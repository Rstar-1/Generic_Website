import React from 'react';

import Container from '../../components/common/Container';
import Banner from '../../components/layout/generic/Banner';
import SEO from '../../seo';

import {
  resolveImagePath,
  getCmsData,
  cmsMap
} from '../../utils';
import { useProductCategories, normalizeProductCategory, getActiveVendorMobile, filterByVendor } from '../../feature/productCategorySlice';

import CatSection from './sections/CatSection';
import OfferSection from '../home/sections/OfferSection';
import FeatureSection from '../home/sections/FeatureSection';
import PatchSection from '../home/sections/PatchSection';

const patchBanner = resolveImagePath('Patch1.jpg');
const catBanner = resolveImagePath('Banner.jpg');

const getSectionCms = (section) =>
    getCmsData(section, cmsMap?.[section]);

const {
    CatB001: bannerTitle,
    CatB002: bannerDesc,
    CatB003: bannerBgImage,
} = getSectionCms("CategoryBanner");

const {
    Offer001: offerTitle,
    Offer002: offerDescription,
    Offer003: offerBannerImage,
    Offer004: { text: offerBtnText, link: offerBtnLink } = {},
    Offer005: offerTrending,
} = getSectionCms("OfferSection");

const {
    Patch001: patchBadge,
    Patch002: patchTitle,
    Patch003: patchDescription,
} = getSectionCms("PatchSection");

const patchBackground = {
    backgroundImage: `linear-gradient(90deg, rgba(10, 15, 25, 0.94) 0%, rgba(10, 15, 25, 0.82) 50%, rgba(10, 15, 25, 0.45) 100%), url(${patchBanner})`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed'
};

const bannerBg = resolveImagePath(bannerBgImage?.url);

const BREADCRUMBS = [
    { label: 'Home', path: '/' },
    { label: 'Categories', path: '/category' }
];

const Category = () => {
    const { categories: rawCategories, allCategories, getAllCategories, loading } = useProductCategories();
    const vendorMobile = getActiveVendorMobile();

    React.useEffect(() => {
        const params = { limit: 'all', isDeleted: false };
        if (vendorMobile) params.mobile = vendorMobile;
        getAllCategories(params);
    }, [getAllCategories, vendorMobile]);

    const categoriesList = React.useMemo(() => {
        const list = allCategories?.length ? allCategories : rawCategories;
        if (!Array.isArray(list)) return [];
        const active = list.filter((c) => c && c.isActive !== false && !c.isDeleted).map(normalizeProductCategory);
        return filterByVendor(active, vendorMobile);
    }, [allCategories, rawCategories, vendorMobile]);

    return (
        <>
            <SEO page="category" breadcrumbs={BREADCRUMBS} />
            <Banner
                title={bannerTitle || "Categories"}
                desc={bannerDesc || "Categories"}
                breadcrumbs={BREADCRUMBS}
                bgImage={bannerBg}
                version="1"
            />
            <Container>
                {loading && categoriesList.length === 0 ? (
                    <div className="py-80 text-center">
                        <p className="para-text text-gray">Loading categories...</p>
                    </div>
                ) : (
                    <CatSection items={categoriesList} />
                )}
            </Container>
            <Container style={{ background: 'var(--forth)' }}>
                <FeatureSection />
            </Container>
            <Container>
                <OfferSection
                    title={offerTitle}
                    description={offerDescription}
                    bannerImage={offerBannerImage}
                    btnText={offerBtnText}
                    btnLink={offerBtnLink}
                    rawTrending={offerTrending}
                />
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

export default React.memo(Category);
