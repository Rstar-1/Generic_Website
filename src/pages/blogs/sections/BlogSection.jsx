import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Pagination from '../../../components/common/Pagination';
import CardLayout from '../../../components/layout/sections/CardLayout';
import {
  getItemSlug,
  getStickyTop,
  findCategory
} from '../../../utils';
import { slugify } from '../../../utils/slugify';

import FilterSection from './FilterSection';
const ITEMS_PER_PAGE = 5;

const BlogSection = React.memo(({
    stickyTop = getStickyTop(),
    blogs: propBlogs,
    categories: propCategories
}) => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = React.useState('');
    const [isMobileCategoryOpen, setIsMobileCategoryOpen] = React.useState(false);
    const [currentPage, setCurrentPage] = React.useState(1);

    const paramCategory = searchParams.get('category');
    const [selectedCategory, setSelectedCategory] = React.useState(paramCategory || null);

    React.useEffect(() => {
        setSelectedCategory(paramCategory || null);
        setCurrentPage(1);
    }, [paramCategory]);

    const blogsList = React.useMemo(() => propBlogs || [], [propBlogs]);
    const categoriesList = React.useMemo(() => propCategories || [], [propCategories]);

    const activeCategory = React.useMemo(() => {
        if (!selectedCategory) return null;
        const sel = String(selectedCategory).trim().toLowerCase();
        const selSlug = slugify(selectedCategory);
        return categoriesList.find((c) => {
            const cId = String(c.id || '').trim().toLowerCase();
            const cMongoId = String(c._id || c.mongoId || '').trim().toLowerCase();
            const cName = String(c.categoryName || c.name || '').trim().toLowerCase();
            const cSlug = slugify(c.categoryName || c.name || '');
            return Boolean(
                (cId && cId === sel) ||
                (cMongoId && cMongoId === sel) ||
                (cName && cName === sel) ||
                (cSlug && selSlug && cSlug === selSlug)
            );
        }) || findCategory(categoriesList, selectedCategory);
    }, [selectedCategory, categoriesList]);

    const activeCategoryLabel = activeCategory?.name || activeCategory?.categoryName || selectedCategory;

    const filteredPosts = React.useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const cat = selectedCategory;

        const activeCatId = String(activeCategory?._id || activeCategory?.mongoId || '').trim().toLowerCase();
        const activeCustomId = String(activeCategory?.id || '').trim().toLowerCase();
        const activeCatName = String(activeCategory?.name || activeCategory?.categoryName || '').trim().toLowerCase();
        const activeCatSlug = slugify(activeCatName);

        const sel = String(cat || '').trim().toLowerCase();
        const selSlug = slugify(cat || '');

        return blogsList.filter((post) => {
            const matchesQuery = query
                ? (post.title || '').toLowerCase().includes(query) ||
                  (post.name || '').toLowerCase().includes(query) ||
                  (post.blogName || '').toLowerCase().includes(query) ||
                  (post.excerpt || '').toLowerCase().includes(query) ||
                  (post.shortDesc || '').toLowerCase().includes(query) ||
                  (post.description || '').toLowerCase().includes(query) ||
                  (post.category || '').toLowerCase().includes(query) ||
                  (post.categoryName || '').toLowerCase().includes(query)
                : true;

            const postCatId = String(post.categoryId?._id || post.categoryId?.id || post.categoryId || '').trim().toLowerCase();
            const postCatName = String(post.categoryName || post.category || '').trim().toLowerCase();
            const postCatSlug = slugify(post.categoryName || post.category || '');

            const matchesCategory = cat
                ? Boolean(
                    (activeCatId && postCatId === activeCatId) ||
                    (activeCustomId && postCatId === activeCustomId) ||
                    (postCatId && postCatId === sel) ||
                    (activeCatName && postCatName === activeCatName) ||
                    (activeCatSlug && postCatSlug && postCatSlug === activeCatSlug) ||
                    (postCatName && postCatName === sel) ||
                    (postCatSlug && selSlug && postCatSlug === selSlug)
                  )
                : true;

            return matchesQuery && matchesCategory;
        });
    }, [blogsList, searchQuery, selectedCategory, activeCategory]);

    const paginatedPosts = React.useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredPosts.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredPosts, currentPage]);

    const handleBlogClick = React.useCallback((post) => {
        if (!post) return;
        setIsMobileCategoryOpen(false);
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
    }, [navigate]);

    const handleSelectCategory = React.useCallback((catId) => {
        setSelectedCategory(catId || null);
        setCurrentPage(1);
        setIsMobileCategoryOpen(false);
        if (catId) {
            setSearchParams({ category: String(catId) });
        } else {
            setSearchParams({});
        }
    }, [setSearchParams]);

    const handleClearCategory = React.useCallback(() => {
        setSelectedCategory(null);
        setCurrentPage(1);
        setSearchParams({});
    }, [setSearchParams]);

    const handleSearchChange = React.useCallback((val) => {
        setSearchQuery(val);
        setCurrentPage(1);
    }, []);

    const categoryProps = {
        searchQuery,
        onSearchChange: handleSearchChange,
        selectedCategory,
        onSelectCategory: handleSelectCategory,
        onBlogClick: handleBlogClick,
        blogs: blogsList,
        categories: categoriesList,
    };

    return (
        <div className="w-full py-40">
            <div className="hidden sm-flex items-center justify-between mb-20">
                <Button
                    onClick={() => setIsMobileCategoryOpen(true)}
                    icon="Filter"
                    text={`Categories & Search${activeCategoryLabel ? ` (${activeCategoryLabel})` : ''}`}
                    iconWidth="11"
                    iconHeight="11"
                    version="v2"
                    variant={selectedCategory || searchQuery ? 'primary' : 'outline'}
                    color={selectedCategory || searchQuery ? 'white' : 'dark'}
                    bg={selectedCategory || searchQuery ? 'dark' : 'tertiary'}
                    className="rounded-30 font-500"
                />
                <p className="small-text text-gray font-500">{filteredPosts.length} Articles</p>
            </div>

            <div className="flex sm-grid-cols-1 items-start gap-12 w-full">
                <div className="w-70 sm-w-full pr-10 sm-pr-1">
                    {activeCategoryLabel && (
                        <div className="flex items-center justify-between mb-20 p-12 bg-forth rounded-5">
                            <p className="small-text font-500 text-dark">
                                Category filter: <span className="text-primary font-600">{activeCategoryLabel}</span>
                            </p>
                            <Button
                                text="Clear"
                                version="v0"
                                bg="transparent"
                                color="danger"
                                className="small-text font-600 cursor-pointer"
                                onClick={handleClearCategory}
                            />
                        </div>
                    )}

                    {filteredPosts.length === 0 ? (
                        <div className="text-center py-100 bg-forth rounded-10">
                            <h4 className="title-text font-600 text-dark uppercase">No articles found</h4>
                            <p className="para-text text-gray capitalize mt-6">Try adjusting your search query or category filter.</p>
                        </div>
                    ) : (
                        <>
                            {paginatedPosts.map((post) => (
                                <CardLayout
                                    key={post.id || post._id || post.title || post.blogName}
                                    version="blog"
                                    item={post}
                                    post={post}
                                    onClick={(b) => handleBlogClick(b || post)}
                                    onSelect={(b) => handleBlogClick(b || post)}
                                />
                            ))}

                            {filteredPosts.length > ITEMS_PER_PAGE && (
                                <div className="flex justify-center mt-30">
                                    <Pagination
                                        page={currentPage}
                                        totalItems={filteredPosts.length}
                                        itemsPerPage={ITEMS_PER_PAGE}
                                        onPageChange={setCurrentPage}
                                        itemName="articles"
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="w-30 sm-hidden pl-10 overflow-auto h-550 sticky" style={{ top: stickyTop }}>
                    <FilterSection {...categoryProps} />
                </div>
            </div>

            <Modal
                type="sidebar"
                placement="left"
                size="sm"
                title="Categories & Search"
                isOpen={isMobileCategoryOpen}
                onClose={() => setIsMobileCategoryOpen(false)}
                footer={null}
            >
                <div className="py-10">
                    <FilterSection {...categoryProps} />
                </div>
            </Modal>
        </div>
    );
});

BlogSection.displayName = 'BlogSection';

export default BlogSection;
