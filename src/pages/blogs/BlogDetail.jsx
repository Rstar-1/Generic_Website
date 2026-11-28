import React from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';

import Container from '../../components/common/Container';
import Banner from '../../components/layout/generic/Banner';
import SEO from '../../seo';
import {
  getItemSlug,
  matchBySlugOrId,
  findCategory,
  resolveImagePath
} from '../../utils';
import { slugify } from '../../utils/slugify';
import { getBlogByIdApi } from '../../api';
import { useBlogs, normalizeBlog, getActiveVendorMobile, filterByVendor, matchesVendor } from '../../feature/blogSlice';
import { useBlogCategories, normalizeBlogCategory } from '../../feature/blogCategorySlice';

import BlogDetailSection from './sections/BlogDetailSection';
import PatchSection from '../home/sections/PatchSection';

const patchBannerBg = resolveImagePath('Patch1.jpg');
const blogBannerBg = resolveImagePath('Banner.jpg');

const patchBackground = {
    backgroundImage: `linear-gradient(90deg, rgba(10, 15, 25, 0.94) 0%, rgba(10, 15, 25, 0.82) 50%, rgba(10, 15, 25, 0.45) 100%), url(${patchBannerBg})`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed'
};

const BlogDetail = () => {
    const location = useLocation();
    const { id } = useParams();
    const [searchParams] = useSearchParams();

    const { blogs: rawBlogs, getBlogs } = useBlogs();
    const { categories: rawCategories, allCategories, getAllBlogCategories } = useBlogCategories();
    const [apiBlog, setApiBlog] = React.useState(null);
    const vendorMobile = getActiveVendorMobile();

    React.useEffect(() => {
        const params = { limit: 'all', isDeleted: false };
        if (vendorMobile) params.mobile = vendorMobile;
        getBlogs(params);
        getAllBlogCategories(params);
    }, [getBlogs, getAllBlogCategories, vendorMobile]);

    const categories = React.useMemo(() => {
        const list = allCategories?.length ? allCategories : rawCategories;
        if (!Array.isArray(list)) return [];
        const filtered = filterByVendor(list, vendorMobile);
        const active = filtered.filter((c) => c && c.isActive !== false && !c.isDeleted);
        return (active.length ? active : filtered).map(normalizeBlogCategory);
    }, [allCategories, rawCategories, vendorMobile]);

    const blogs = React.useMemo(() => {
        if (!Array.isArray(rawBlogs)) return [];
        const filtered = filterByVendor(rawBlogs, vendorMobile);
        return filtered.map(normalizeBlog).map((b) => {
            const matchedCat = categories.find((c) => {
                const cId = String(c.id || '').toLowerCase();
                const cMongoId = String(c._id || c.mongoId || '').toLowerCase();
                const bCat = String(b.categoryId || '').toLowerCase();
                return (cId && cId === bCat) || (cMongoId && cMongoId === bCat);
            });
            if (matchedCat) {
                const cName = matchedCat.categoryName || matchedCat.name;
                return { ...b, category: cName, categoryName: cName };
            }
            return b;
        });
    }, [rawBlogs, categories, vendorMobile]);

    const targetId = id || searchParams.get('id') || searchParams.get('slug');

    const matchedBlog = React.useMemo(() => {
        if (!blogs.length) return null;
        if (targetId) {
            return blogs.find((b) => matchBySlugOrId(b, targetId)) || null;
        }
        return blogs[0] || null;
    }, [targetId, blogs]);

    React.useEffect(() => {
        const isDbId = (val) => typeof val === 'string' && (/^[0-9a-fA-F]{24}$/.test(val) || /^BLOG-\d+$/i.test(val));
        const lookupId = matchedBlog?._id || matchedBlog?.id || (isDbId(targetId) ? targetId : null);
        if (!lookupId) return;
        let isMounted = true;
        getBlogByIdApi(lookupId)
            .then((res) => {
                if (!isMounted || !res) return;
                const rawItem = res?.data?.blog || (res?.data && !Array.isArray(res.data) ? res.data : (Array.isArray(res?.data) ? res.data[0] : res));
                if (rawItem && (rawItem._id || rawItem.id || rawItem.title || rawItem.blogName)) {
                    const norm = normalizeBlog(rawItem);
                    if (matchesVendor(norm, vendorMobile)) {
                        setApiBlog(norm);
                    }
                }
            })
            .catch(() => {});
        return () => {
            isMounted = false;
        };
    }, [targetId, matchedBlog?._id, matchedBlog?.id, vendorMobile]);

    const currentBlog = React.useMemo(() => {
        if (apiBlog) return apiBlog;
        if (location.state?.blog) return normalizeBlog(location.state.blog);
        return matchedBlog || blogs[0] || null;
    }, [apiBlog, location.state, matchedBlog, blogs]);

    const category = React.useMemo(() => {
        if (!currentBlog) return null;
        return categories.find((c) =>
            (c.id && (c.id === currentBlog.categoryId || c.id === currentBlog._id)) ||
            (c._id && (c._id === currentBlog.categoryId || c._id === currentBlog._id)) ||
            (c.name && c.name.toLowerCase() === (currentBlog.categoryName || currentBlog.category)?.toLowerCase()) ||
            (c.categoryName && c.categoryName.toLowerCase() === (currentBlog.categoryName || currentBlog.category)?.toLowerCase())
        ) || findCategory(categories, currentBlog);
    }, [categories, currentBlog]);

    const categoryName = category?.name || category?.categoryName || (typeof currentBlog?.categoryName === 'string' && currentBlog.categoryName) || (typeof currentBlog?.category === 'string' && !/^[0-9a-fA-F]{24}$/.test(currentBlog.category) ? currentBlog.category : '') || 'News & Media';
    const title = currentBlog?.blogName || currentBlog?.title || currentBlog?.name;
    const blogId = currentBlog?.id || currentBlog?._id || id;
    const blogSlug = slugify(currentBlog?.blogName || currentBlog?.title || currentBlog?.name || '') || getItemSlug(currentBlog) || blogId;
    const description = currentBlog?.shortDesc || currentBlog?.excerpt || currentBlog?.description?.slice(0, 160) || 'Read our latest blog post.';
    const path = blogSlug ? `/blog-detail/${blogSlug}` : '/blog-detail';

    const enrichedBlog = React.useMemo(() => {
        if (!currentBlog) return null;
        return {
            ...currentBlog,
            categoryName,
            category: categoryName,
            categoryId: category?.id || category?._id || currentBlog.categoryId,
        };
    }, [currentBlog, categoryName, category]);

    const breadcrumbs = React.useMemo(() => [
        { label: 'Home', path: '/' },
        { label: categoryName, path: `/blog?category=${encodeURIComponent(categoryName)}` },
        { label: title, path: `/blog-detail/${blogSlug}` }
    ], [categoryName, title, blogSlug]);

    return (
        <>
            <SEO
                page="blogDetail"
                title={title}
                description={description}
                image={currentBlog?.image}
                path={path}
                type="article"
                article={{
                    title,
                    description,
                    image: currentBlog?.image,
                    datePublished: currentBlog?.date,
                    author: currentBlog?.author || 'Admin',
                }}
                breadcrumbs={breadcrumbs}
            />
            <Banner title={title || "Blogs Overview"} desc='' breadcrumbs={breadcrumbs} bgImage={blogBannerBg} />
            {enrichedBlog ? (
                <BlogDetailSection blog={enrichedBlog} blogs={blogs} categories={categories} />
            ) : (
                <Container>
                    <div className="py-80 text-center">
                        <p className="para-text text-gray">Loading article...</p>
                    </div>
                </Container>
            )}
            <Container className="relative z-10" style={patchBackground}>
                <PatchSection />
            </Container>
        </>
    );
};

export default React.memo(BlogDetail);