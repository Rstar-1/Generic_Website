import React from 'react';
import { useNavigate } from 'react-router-dom';

import Heading from '../../../components/layout/generic/Heading';
import SlideLayout from '../../../components/layout/sections/SlideLayout';
import CardLayout from '../../../components/layout/sections/CardLayout';

import {
  navigateToProduct,
  navigateToCategory
} from '../../../utils';
import { useProducts, normalizeProduct } from '../../../feature/productSlice';

const ProductSection = ({
    tag = 'SPECIAL OFFERS FOR YOU',
    title = 'Featured Products & Popular Designs',
    actionText = 'Shop All Products',
    actionLink = '/products',
    products: propProducts
}) => {
    const navigate = useNavigate();
    const { products: hookProducts, getProducts } = useProducts();

    React.useEffect(() => {
        if (!propProducts && (!hookProducts || hookProducts.length === 0)) {
            getProducts({ limit: 'all', isDeleted: false });
        }
    }, [propProducts, hookProducts, getProducts]);

    const allProducts = React.useMemo(() => {
        const list = propProducts || hookProducts || [];
        return (Array.isArray(list) ? list : []).filter((p) => p && !p.isBanner && !p.isDeleted).map(normalizeProduct);
    }, [propProducts, hookProducts]);

    const firstRowProducts = React.useMemo(() => allProducts.slice(0, 6), [allProducts]);
    const secondRowProducts = React.useMemo(
        () => (allProducts.length > 6 ? allProducts.slice(6, 12) : allProducts.slice(0, 6)),
        [allProducts]
    );

    const handleProductClick = React.useCallback((item) => {
        navigateToProduct(navigate, item);
    }, [navigate]);

    const handleCategoryClick = React.useCallback((cat) => {
        navigateToCategory(navigate, cat);
    }, [navigate]);

    return (
        <div className="w-full py-50">
            <Heading
                version="v2"
                tag={tag}
                title={title}
                actionText={actionText || "Shop All Products"}
                actionLink={actionLink || "/products"}
            />

            <SlideLayout
                items={firstRowProducts}
                className="mt-20"
                renderItem={(item) => (
                    <CardLayout
                        key={item.id || item._id}
                        item={item}
                        onProductClick={handleProductClick}
                        onCategoryClick={handleCategoryClick}
                    />
                )}
            />

            <SlideLayout
                items={secondRowProducts}
                className="mt-30"
                renderItem={(item) => (
                    <CardLayout
                        key={item.id || item._id}
                        item={item}
                        onProductClick={handleProductClick}
                        onCategoryClick={handleCategoryClick}
                    />
                )}
            />
        </div>
    );
};

export default React.memo(ProductSection);
