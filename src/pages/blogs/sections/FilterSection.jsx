import React from 'react';
import { useNavigate } from 'react-router-dom';

import Image from '../../../components/common/Image';
import Fields from '../../../components/forms/Fields';
import {
  resolveImagePath,
  getItemSlug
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
            const catId = cat.id || cat._id;
            const catName = cat.categoryName || cat.name || 'General';
            const apiCount = (cat.count !== undefined && cat.count !== null && !isNaN(cat.count)) ? Number(cat.count) : null;
            const count = apiCount !== null
                ? apiCount
                : blogsList.filter(
                    (b) => b.categoryId === catId ||
                           String(b.categoryId) === String(catId) ||
                           b.category?.toLowerCase() === catName.toLowerCase() ||
                           b.categoryName?.toLowerCase() === catName.toLowerCase()
                ).length;
            return { ...cat, id: catId, name: catName, categoryName: catName, count: String(count).padStart(2, '0') };
        });
    }, [categoriesList, blogsList]);

    const recentPosts = React.useMemo(() => {
        const filtered = excludeBlogId
            ? blogsList.filter((b) => (b.id !== excludeBlogId && b._id !== excludeBlogId))
            : blogsList;
        return filtered.slice(0, 3);
    }, [blogsList, excludeBlogId]);

    const isCatActive = React.useCallback((cat) => {
        const catId = cat.id || cat._id;
        const catName = cat.categoryName || cat.name;
        return selectedCategory === catId ||
               String(selectedCategory) === String(catId) ||
               (catName && String(selectedCategory).toLowerCase() === catName.toLowerCase());
    }, [selectedCategory]);

    const handleCategoryClick = React.useCallback((cat) => {
        const catKey = cat.id || cat._id || cat.categoryName || cat.name;
        if (onSelectCategory) {
            onSelectCategory(isCatActive(cat) ? null : catKey);
        } else {
            navigate(`/blog?category=${encodeURIComponent(catKey)}`);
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
                                key={cat.id || cat.name}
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
                    {recentPosts.map((post) => (
                        <div
                            key={post.id || post._id || post.title}
                            onClick={() => handlePostClick(post)}
                            className="flex items-center gap-12 mb-10 cursor-pointer"
                        >
                            <div className="w-35 h-100px rounded-5 overflow-hidden flex-shrink-0">
                                <Image
                                    src={resolveImagePath(post.image)}
                                    alt={post.title}
                                    className="w-full h-full object-cover flex"
                                />
                            </div>
                            <div className="w-65">
                                <p className="text-primary mini-text font-600 mb-3">{post.date}</p>
                                <h5 className="text-dark mid-text font-600 line-clamp1">{post.title}</h5>
                                <p className="text-gray mt-4 small-text font-400 line-clamp2">{post.excerpt}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
});

FilterSection.displayName = 'FilterSection';

export default FilterSection;