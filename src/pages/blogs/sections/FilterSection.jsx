import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

import Image from '../../../components/common/Image';
import Fields from '../../../components/forms/Fields';
import {
  resolveImagePath,
  getItemSlug,
  formatDate
} from '../../../utils';
import { slugify } from '../../../utils/slugify';

const FilterSection = React.memo(({
    searchQuery = '',
    onSearchChange,
    selectedCategory = null,
    onSelectCategory,
    excludeBlogId,
    onBlogClick,
    blogs: propBlogs,
    categories: propCategories,
}) => {
    const navigate = useNavigate();
    const blogsList = React.useMemo(() => propBlogs || [], [propBlogs]);
    const categoriesList = React.useMemo(() => propCategories || [], [propCategories]);

    const categories = React.useMemo(() => {
        return categoriesList.map((cat) => {
            const catId = String(cat.id || '').trim().toLowerCase();
            const catMongoId = String(cat._id || cat.mongoId || '').trim().toLowerCase();
            const catName = cat.categoryName || cat.name || 'General';
            const catNameLower = catName.trim().toLowerCase();
            const catSlug = slugify(catName);

            const count = blogsList.filter((b) => {
                const bCatId = String(b.categoryId?._id || b.categoryId?.id || b.categoryId || '').trim().toLowerCase();
                const bCatName = String(b.categoryName || b.category || '').trim().toLowerCase();
                const bCatSlug = slugify(b.categoryName || b.category || '');

                return Boolean(
                    (catId && bCatId === catId) ||
                    (catMongoId && bCatId === catMongoId) ||
                    (catNameLower && bCatName === catNameLower) ||
                    (catSlug && bCatSlug && catSlug === bCatSlug)
                );
            }).length;

            return {
                ...cat,
                id: cat.id || cat._id,
                _id: cat._id || cat.id,
                name: catName,
                categoryName: catName,
                count: String(count).padStart(2, '0')
            };
        });
    }, [categoriesList, blogsList]);

    const recentPosts = React.useMemo(() => {
        const filtered = excludeBlogId
            ? blogsList.filter((b) => (b.id !== excludeBlogId && b._id !== excludeBlogId))
            : blogsList;
        return filtered.slice(0, 3);
    }, [blogsList, excludeBlogId]);

    const isCatActive = React.useCallback((cat) => {
        if (!selectedCategory) return false;
        const sel = String(selectedCategory).trim().toLowerCase();
        const selSlug = slugify(selectedCategory);

        const catId = String(cat.id || '').trim().toLowerCase();
        const catMongoId = String(cat._id || cat.mongoId || '').trim().toLowerCase();
        const catName = String(cat.categoryName || cat.name || '').trim().toLowerCase();
        const catSlug = slugify(cat.categoryName || cat.name || '');

        return Boolean(
            (catId && sel === catId) ||
            (catMongoId && sel === catMongoId) ||
            (catName && sel === catName) ||
            (catSlug && selSlug && catSlug === selSlug)
        );
    }, [selectedCategory]);

    const handleCategoryClick = React.useCallback((cat) => {
        const catKey = cat.name || cat.categoryName || cat.id || cat._id;
        const active = isCatActive(cat);
        const nextVal = active ? null : catKey;
        if (onSelectCategory) {
            onSelectCategory(nextVal);
        } else {
            if (nextVal) {
                navigate(`/blog?category=${encodeURIComponent(nextVal)}`);
            } else {
                navigate('/blog');
            }
        }
    }, [onSelectCategory, isCatActive, navigate]);

    const handlePostClick = React.useCallback((post) => {
        if (!post) return;
        if (onBlogClick) {
            onBlogClick(post);
        } else {
            const slug = slugify(post.blogName || post.title || post.name || '') || post.slug || post.id || post._id || 'detail';
            let cleanPost = null;
            try {
                cleanPost = JSON.parse(JSON.stringify(post));
            } catch {}
            try {
                navigate(`/blog-detail/${slug}`, { state: cleanPost ? { blog: cleanPost } : undefined });
            } catch {
                navigate(`/blog-detail/${slug}`);
            }
        }
    }, [onBlogClick, navigate]);

    const handleSearch = React.useCallback((val) => {
        if (onSearchChange) onSearchChange(val);
        else navigate('/blog');
    }, [onSearchChange, navigate]);

    return (
        <aside className="w-full pb-50 sm-pb-5">
            <div className="mb-25 bg-forth rounded-10 p-15">
                <Fields
                    type="input"
                    placeholder="Search articles..."
                    value={searchQuery}
                    onChange={handleSearch}
                    icon="Search"
                    iconPosition="right"
                />
            </div>

            <div className="mb-25">
                <h4 className="text-dark mid-text font-600">All Categories</h4>
                <div className="grid-cols-1 gap-10 mt-15">
                    {categories.map((cat) => {
                        const active = isCatActive(cat);
                        return (
                            <div
                                key={cat.id || cat._id || cat.name}
                                onClick={() => handleCategoryClick(cat)}
                                className={`rounded-5 p-15 flex justify-between items-center cursor-pointer transition-colors ${
                                    active ? 'bg-primary text-white' : 'bg-forth text-dark hover:bg-white'
                                }`}
                            >
                                <h5 className={`headmini-text font-500 ${active ? 'text-white' : 'text-dark'}`}>{cat.name}</h5>
                                <p className={`mini-text font-500 ${active ? 'text-white' : 'text-light'}`}>({cat.count})</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mb-25">
                <h4 className="text-dark mid-text font-600">Recent Posts</h4>
                <div className="mt-15 grid-cols-1 gap-12">
                    {recentPosts.map((post) => {
                        const pTitle = post.blogName || post.title || post.name || 'Article';
                        const pDate = formatDate(post.createdAt || post.date, 'short') || 'Recent';
                        const pSlug = slugify(pTitle) || post.slug || post.id || post._id || 'detail';
                        const pDesc = post.shortDesc || post.excerpt || post.description || '';
                        return (
                            <div
                                key={post.id || post._id || pTitle}
                                onClick={() => handlePostClick(post)}
                                className="flex items-center gap-12 mb-10 cursor-pointer group"
                            >
                                <div className="w-35 h-100px rounded-5 overflow-hidden flex-shrink-0">
                                    <Image
                                        src={resolveImagePath(post.image)}
                                        alt={pTitle}
                                        className="w-full h-full object-cover flex group-hover:scale-105 transition-transform"
                                    />
                                </div>
                                <div className="w-65">
                                    <p className="text-primary mini-text font-600 mb-3">{pDate}</p>
                                    <h5 className="text-dark mid-text font-600 line-clamp1 group-hover:text-primary transition-colors">{pTitle}</h5>
                                    {pDesc && <p className="text-gray mt-4 small-text font-400 line-clamp2">{pDesc}</p>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
});

FilterSection.displayName = 'FilterSection';

export default FilterSection;
