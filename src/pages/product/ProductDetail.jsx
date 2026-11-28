import React from 'react';
import { useParams, useLocation } from 'react-router-dom';

import Container from '../../components/common/Container';
import Banner from '../../components/layout/generic/Banner';
import SEO from '../../seo';
import { SITE_NAME } from '../../seo/seoConfig';

import {
  resolveImagePath,
  getItemSlug,
  matchBySlugOrId,
  findCategory
} from '../../utils';
import { useProducts, normalizeProduct, getActiveVendorMobile, filterByVendor, matchesVendor } from '../../feature/productSlice';
import { useProductCategories, normalizeProductCategory } from '../../feature/productCategorySlice';
import { getProductByIdApi } from '../../api';

import ProductDetailSection from './sections/ProductDetailSection';
import PatchSection from '../home/sections/PatchSection';

const patchBannerBg = resolveImagePath('Patch1.jpg');
const productBannerBg = resolveImagePath('Banner.jpg');

const patchBackground = {
    backgroundImage: `linear-gradient(90deg, rgba(10, 15, 25, 0.94) 0%, rgba(10, 15, 25, 0.82) 50%, rgba(10, 15, 25, 0.45) 100%), url(${patchBannerBg})`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed'
};

const ProductDetail = () => {
    const { id } = useParams();
    const location = useLocation();

    const { products: rawProducts, getProducts } = useProducts();
    const { categories: rawCategories, allCategories, getAllCategories } = useProductCategories();
    const [apiProduct, setApiProduct] = React.useState(null);
    const vendorMobile = getActiveVendorMobile();

    React.useEffect(() => {
        const params = { limit: 'all', isDeleted: false };
        if (vendorMobile) params.mobile = vendorMobile;
        getProducts(params);
        getAllCategories(params);
    }, [getProducts, getAllCategories, vendorMobile]);

    const productsList = React.useMemo(() => {
        if (!Array.isArray(rawProducts)) return [];
        const filtered = filterByVendor(rawProducts, vendorMobile);
        return filtered.filter((p) => p && !p.isDeleted).map(normalizeProduct);
    }, [rawProducts, vendorMobile]);

    const categoriesList = React.useMemo(() => {
        const list = allCategories?.length ? allCategories : rawCategories;
        if (!Array.isArray(list)) return [];
        const filtered = filterByVendor(list, vendorMobile);
        return filtered.filter((c) => c && c.isActive !== false && !c.isDeleted).map(normalizeProductCategory);
    }, [allCategories, rawCategories, vendorMobile]);

    const matchedProduct = React.useMemo(() => {
        if (location.state?.product) {
            const locProd = normalizeProduct(location.state.product);
            if (matchesVendor(locProd, vendorMobile)) return locProd;
        }
        if (id) {
            return productsList.find((p) => matchBySlugOrId(p, id)) || null;
        }
        return productsList.find((p) => !p.isBanner) || productsList[0] || null;
    }, [id, location.state, productsList, vendorMobile]);

    React.useEffect(() => {
        const isDbId = (val) => typeof val === 'string' && (/^[0-9a-fA-F]{24}$/.test(val) || /^PROD-\d+$/i.test(val));
        const lookupId = matchedProduct?._id || matchedProduct?.id || (isDbId(id) ? id : null);
        if (!lookupId) return;
        let isMounted = true;
        getProductByIdApi(lookupId)
            .then((res) => {
                if (!isMounted || !res) return;
                const raw = res?.data?.product || (res?.data && !Array.isArray(res.data) ? res.data : (Array.isArray(res?.data) ? res.data[0] : res));
                if (raw && (raw._id || raw.id || raw.name || raw.title)) {
                    const norm = normalizeProduct(raw);
                    if (matchesVendor(norm, vendorMobile)) {
                        setApiProduct(norm);
                    }
                }
            })
            .catch(() => {});
        return () => {
            isMounted = false;
        };
    }, [id, matchedProduct?._id, matchedProduct?.id, vendorMobile]);

    const product = React.useMemo(() => {
        if (apiProduct) return apiProduct;
        return matchedProduct;
    }, [apiProduct, matchedProduct]);

    const category = React.useMemo(() => {
        if (!product) return null;
        return categoriesList.find((c) => {
            const cId = String(c.id || c._id || '').toLowerCase();
            const cName = String(c.name || c.categoryName || '').toLowerCase();
            const pCatId = String(product.categoryId || '').toLowerCase();
            const pCat = String(product.category || '').toLowerCase();
            return (cId && (cId === pCatId || cId === pCat)) || (cName && (cName === pCat || cName === pCatId));
        }) || findCategory(categoriesList, product);
    }, [product, categoriesList]);

    const categoryName = category?.name || category?.categoryName || product?.category || 'Products';
    const productName = product?.name || product?.title || 'Product';
    const productId = product?.id || id || '';
    const productSlug = getItemSlug(product) || productId;

    const breadcrumbs = React.useMemo(() => [
        { label: 'Home', path: '/' },
        { label: categoryName, path: `/product?category=${encodeURIComponent(categoryName)}` },
        { label: productName, path: `/product/${productSlug}` }
    ], [categoryName, productName, productSlug]);

    return (
        <>
            <SEO
                page="productDetail"
                title={`${productName} | ${SITE_NAME || 'Ashmita Vinyls'}`}
                description={product?.desc || product?.description || `Explore ${productName} by ${SITE_NAME || 'Ashmita Vinyls'}. Premium industrial PVC vinyl solutions.`}
                image={product?.image}
                path={`/product/${productSlug}`}
                type="product"
                product={{
                    name: productName,
                    description: product?.desc || product?.description,
                    images: product?.images,
                    price: product?.price,
                    currency: 'INR',
                    stock: product?.inStock ? (product?.stockCount || 10) : 0,
                    sku: `AV-${productId}`,
                    brand: product?.vendor || product?.brand || SITE_NAME || 'Ashmita Vinyls',
                }}
                breadcrumbs={breadcrumbs}
            />
            <Banner title="Product Overview" desc={productName} breadcrumbs={breadcrumbs} bgImage={productBannerBg} />
            {product ? (
                <ProductDetailSection
                    currentProduct={product}
                    category={category}
                    products={productsList}
                    categories={categoriesList}
                />
            ) : (
                <Container>
                    <div className="py-80 text-center">
                        <p className="para-text text-gray">Loading product details...</p>
                    </div>
                </Container>
            )}
            <Container className="relative z-10" style={patchBackground}>
                <PatchSection />
            </Container>
        </>
    );
};

export default React.memo(ProductDetail);
