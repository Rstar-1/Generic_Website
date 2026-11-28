import React from 'react';
import Container from '../../components/common/Container';
import Banner from '../../components/layout/generic/Banner';
import SEO from '../../seo';
import {
  resolveImagePath,
  getStickyTop,
  getCmsData,
  cmsMap
} from '../../utils';
import { useBlogs, normalizeBlog, getActiveVendorMobile, filterByVendor } from '../../feature/blogSlice';
import { useBlogCategories, normalizeBlogCategory } from '../../feature/blogCategorySlice';

import BlogSection from './sections/BlogSection';
import PatchSection from '../home/sections/PatchSection';

const patchBannerBg = resolveImagePath('Patch1.jpg');
const blogBannerBg = resolveImagePath('Banner.jpg');

const getSectionCms = (section) =>
    getCmsData(section, cmsMap?.[section]);

const {
    Blog001: bannerTitle,
    Blog002: bannerDesc,
    Blog003: bannerBgImage,
} = getSectionCms("BlogSection");

const {
    Patch001: patchBadge,
    Patch002: patchTitle,
    Patch003: patchDescription,
} = getSectionCms("PatchSection");

const patchBackground = {
    backgroundImage: `linear-gradient(90deg, rgba(10, 15, 25, 0.94) 0%, rgba(10, 15, 25, 0.82) 50%, rgba(10, 15, 25, 0.45) 100%), url(${patchBannerBg})`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed'
};

const bannerBg = resolveImagePath(bannerBgImage?.url);

const BREADCRUMBS = [
    { label: 'Home', path: '/' },
    { label: 'News & Media', path: '/blog' }
];

const Blog = () => {
    const stickyTop = React.useMemo(() => getStickyTop(), []);
    const { blogs: rawBlogs, getBlogs, loading: blogsLoading } = useBlogs();
    const { categories: rawCategories, allCategories, getAllBlogCategories } = useBlogCategories();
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
        const active = list.filter((c) => c && c.isActive !== false && !c.isDeleted);
        const mapped = (active.length ? active : list).map(normalizeBlogCategory);
        return filterByVendor(mapped, vendorMobile);
    }, [allCategories, rawCategories, vendorMobile]);

    const blogs = React.useMemo(() => {
        if (!Array.isArray(rawBlogs)) return [];
        const vendorFiltered = filterByVendor(rawBlogs, vendorMobile);
        return vendorFiltered.map(normalizeBlog).map((b) => {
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

    return (
        <>
            <SEO page="blog" breadcrumbs={BREADCRUMBS} />
            <Banner
                title={bannerTitle || "News & Articles"}
                desc={bannerDesc || "News & Media"}
                breadcrumbs={BREADCRUMBS}
                bgImage={bannerBg}
            />
            <Container>
                <BlogSection stickyTop={stickyTop} blogs={blogs} categories={categories} />
            </Container>
            <Container className="relative z-10" style={patchBackground}>
                <PatchSection
                    badge={patchBadge}
                    title={patchTitle}
                    description={patchDescription}
                />
            </Container>
        </>
    );
};

export default React.memo(Blog);