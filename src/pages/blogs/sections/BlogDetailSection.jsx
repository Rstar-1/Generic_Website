import React from 'react';
import { useNavigate, useLocation, useParams, useSearchParams } from 'react-router-dom';

import Container from '../../../components/common/Container';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import Image from '../../../components/common/Image';
import Icon from '../../../components/common/Icon';
import Fields from '../../../components/forms/Fields';
import Badge from '../../../components/common/Badge';
import {
  resolveImagePath,
  getItemSlug,
  matchBySlugOrId,
  shareContent,
  formatDate
} from '../../../utils';
import { slugify } from '../../../utils/slugify';

import FilterSection from './FilterSection';

const BlogDetailSection = React.memo(({
    blog: propBlog,
    blogs: propBlogs,
    categories: propCategories
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const [isMobileCategoryOpen, setIsMobileCategoryOpen] = React.useState(false);

    const blogsList = React.useMemo(() => propBlogs || [], [propBlogs]);

    const currentBlog = React.useMemo(() => {
        if (propBlog) return propBlog;
        if (location.state?.blog) return location.state.blog;
        const target = id || searchParams.get('id') || searchParams.get('slug');
        return (target ? blogsList.find((b) => matchBySlugOrId(b, target)) : null) || blogsList[0] || null;
    }, [propBlog, location.state, id, searchParams, blogsList]);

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
        setIsMobileCategoryOpen(false);
        if (catId) {
            navigate(`/blog?category=${encodeURIComponent(catId)}`);
        } else {
            navigate('/blog');
        }
    }, [navigate]);

    const handleShare = React.useCallback((platform) => {
        const blogSlug = slugify(currentBlog?.blogName || currentBlog?.title || currentBlog?.name || '') || getItemSlug(currentBlog) || currentBlog?.id || currentBlog?._id;
        shareContent({
            platform,
            url: `${window.location.origin}/blog-detail/${blogSlug}`,
            title: currentBlog?.blogName || currentBlog?.title || 'Check out this article'
        });
    }, [currentBlog]);

    const activeReviews = React.useMemo(() => {
        const revs = currentBlog?.reviews || [];
        return Array.isArray(revs) ? revs.filter((r) => r && r.isActive !== false && !r.isDeleted) : [];
    }, [currentBlog?.reviews]);

    if (!currentBlog) return null;

    const authorName = currentBlog.createdBy?.fullname || currentBlog.author || currentBlog.creatorName || 'Admin';
    const publishedDate = formatDate(currentBlog.createdAt || currentBlog.date, 'short') || 'Recent';

    const renderSidebar = () => (
        <FilterSection
            selectedCategory={currentBlog.categoryId || currentBlog.category}
            onSelectCategory={handleSelectCategory}
            excludeBlogId={currentBlog.id || currentBlog._id}
            onBlogClick={handleBlogClick}
            blogs={blogsList}
            categories={propCategories}
        />
    );

    return (
        <Container>
            <div className="py-60">
                <div className="hidden sm-flex items-center justify-between mb-20">
                    <Button
                        onClick={() => setIsMobileCategoryOpen(true)}
                        icon="Filter"
                        text="Categories & Articles"
                        iconWidth="11"
                        iconHeight="11"
                        version="v2"
                        variant="outline"
                        color="dark"
                        bg="tertiary"
                        className="rounded-30 font-500"
                    />
                </div>

                <div className="flex sm-grid-cols-1 items-start gap-12 w-full">
                    <div className="w-70 sm-w-full pr-10 sm-pr-1">
                        <div className="relative">
                            <Image
                                src={resolveImagePath(currentBlog.image)}
                                alt={currentBlog.blogName || currentBlog.title}
                                className="flex rounded-10 h-450 sm-h-300 w-full object-cover"
                            />
                            {(currentBlog.category || currentBlog.categoryName) && (
                                <div
                                    onClick={() => handleSelectCategory(currentBlog.categoryId || currentBlog.category || currentBlog.categoryName)}
                                    className="cursor-pointer absolute bottom-0 left-0 m-16 sm-m-8"
                                >
                                    <Badge text={currentBlog.categoryName || currentBlog.category} color="primary" size="md" shape="rounded" className="font-500" />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center flex-wrap gap-12 mt-20">
                            <div className="flex items-center gap-6">
                                <Icon name="Customers" width="15" height="15" stroke="var(--gray)" />
                                <p className="small-text text-gray font-400">By {authorName}</p>
                            </div>
                            <div className="flex items-center gap-6 ml-10">
                                <Icon name="Box" width="15" height="15" stroke="var(--gray)" />
                                <p className="small-text text-gray font-400">{publishedDate}</p>
                            </div>
                            {currentBlog.readTime && (
                                <div className="flex items-center gap-6">
                                    <Icon name="Clock" width="15" height="15" stroke="var(--gray)" />
                                    <p className="small-text text-gray font-400">{currentBlog.readTime}</p>
                                </div>
                            )}
                        </div>

                        <h1 className="text-dark font-600 head-text uppercase mt-16">{currentBlog.blogName || currentBlog.title || currentBlog.name}</h1>

                        {currentBlog.shortDesc && (
                            <div className="p-16 rounded-8 bg-forth mt-16 border-l-4 border-primary">
                                <p className="para-text text-dark font-500 leading-relaxed">{currentBlog.shortDesc}</p>
                            </div>
                        )}

                        <p className="text-gray font-400 para-text mt-14 leading-relaxed whitespace-pre-line">{currentBlog.description || currentBlog.content}</p>

                        {currentBlog.quote && (
                            <blockquote className="rounded-8 p-20 relative mt-20 bg-light-warning border-l-4 border-warning">
                                <p className="para-text font-500 text-dark italic">"{currentBlog.quote}"</p>
                            </blockquote>
                        )}

                        {Array.isArray(currentBlog.specifications) && currentBlog.specifications.length > 0 && (
                            <div className="mt-30 pt-20 bordt">
                                <h4 className="text-dark uppercase mid-text font-600 mb-14">Specifications</h4>
                                <div className="grid grid-cols-2 sm-grid-cols-1 gap-10">
                                    {currentBlog.specifications.map((spec, sIdx) => (
                                        <div key={spec.id || spec._id || sIdx} className="p-12 rounded-5 bg-forth flex justify-between items-center">
                                            <span className="small-text font-600 text-dark">{spec.name}</span>
                                            <span className="small-text font-400 text-gray">{spec.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex sm-grid-cols-1 sm-gap-12 justify-between items-center py-20 bordb mb-20 mt-20">
                            <div className="flex gap-8 items-center flex-wrap">
                                {(currentBlog.badges || currentBlog.tags)?.map((tag, tIdx) => (
                                    <Badge key={typeof tag === 'string' ? tag : (tag.text || tag.name || tIdx)} text={typeof tag === 'string' ? tag : (tag.text || tag.name)} color="gray" size="md" shape="pill" className="font-500" />
                                ))}
                            </div>

                            <div className="flex gap-10 items-center">
                                {['Facebook', 'WhatsApp', 'Instagram'].map((iconName) => (
                                    <div
                                        key={iconName}
                                        onClick={() => handleShare(iconName)}
                                        className="cursor-pointer hover:opacity-80 flex items-center justify-center p-4 transition-all"
                                        title={`Share on ${iconName}`}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && handleShare(iconName)}
                                    >
                                        <Icon name={iconName} width="16" height="16" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-20">
                            <h3 className="text-dark uppercase mid-text font-600">
                                Reviews & Comments <span className="font-400 headmini-text">({activeReviews.length.toString().padStart(2, '0')})</span>
                            </h3>

                            {activeReviews.length === 0 ? (
                                <p className="small-text text-gray mt-12">No reviews yet.</p>
                            ) : (
                                <div className="grid-cols-1 gap-12 mt-12">
                                    {activeReviews.map((c, cIdx) => {
                                        const reviewerName = c.createdBy?.fullname || c.name || 'User';
                                        const reviewerAvatar = resolveImagePath(c.createdBy?.image || c.createdBy?.avatar || c.avatar);
                                        const reviewDate = c.createdAt ? formatDate(c.createdAt, 'short') : '';
                                        return (
                                            <div key={c.id || c._id || cIdx} className="flex gap-12 items-start py-20 bordb w-full">
                                                <div className="w-10 sm-w-20 flex-shrink-0">
                                                    <Image
                                                        src={reviewerAvatar}
                                                        alt={reviewerName}
                                                        width="45"
                                                        height="45"
                                                        className="object-cover rounded-full w-45 h-45"
                                                    />
                                                </div>

                                                <div className="w-90 sm-w-80">
                                                    <div className="flex items-center justify-between">
                                                        <h5 className="text-dark mid-text font-600 uppercase">{reviewerName}</h5>
                                                        {reviewDate && <span className="mini-text text-gray font-400">{reviewDate}</span>}
                                                    </div>
                                                    <Fields type="rating" value={c.rating || 5} disabled size={15} gap={2} className="mt-4" />
                                                    <p className="small-text text-gray font-400 mt-8 leading-relaxed whitespace-pre-line">{c.comment || c.text || c.review}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="w-30 sm-hidden pl-10">{renderSidebar()}</div>
                </div>

                <Modal
                    type="sidebar"
                    placement="left"
                    size="sm"
                    title="Categories & Articles"
                    isOpen={isMobileCategoryOpen}
                    onClose={() => setIsMobileCategoryOpen(false)}
                    footer={null}
                >
                    <div className="py-10">{renderSidebar()}</div>
                </Modal>
            </div>
        </Container>
    );
});

BlogDetailSection.displayName = 'BlogDetailSection';

export default BlogDetailSection;
