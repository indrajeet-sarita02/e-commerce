'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProducts, useCategories } from '@/hooks/use-products';
import { useBanners } from '@/hooks/use-banners';
import { ProductCard } from '@/components/product/ProductCard';
import { getImageUrl } from '@/lib/utils';
import { useTranslation } from '@/hooks/use-translation';

export default function HomePage() {
  const { t } = useTranslation();
  const { data: newData } = useProducts({ sort: 'created_at_desc', limit: 12 });
  const { data: featuredData } = useProducts({ is_featured: true, limit: 12 });
  const { data: allProductsData } = useProducts({ limit: 20 });
  const { data: categoriesData } = useCategories();
  const { data: bannersData } = useBanners();

  const newProducts = newData?.data || [];
  const featured = featuredData?.data || [];
  const allProducts = allProductsData?.data || [];
  const categories = categoriesData?.data || [];
  const banners = bannersData?.data || [];

  const homepageBanners = banners.filter((b) => b.type === 'homepage').sort((a, b) => a.sortOrder - b.sortOrder);
  const [activeTab, setActiveTab] = useState<'new' | 'bestseller' | 'featured'>('new');

  const tabProducts = {
    new: newProducts,
    bestseller: [...allProducts].reverse().slice(0, 12),
    featured: featured,
  };

  const [trendingTab, setTrendingTab] = useState('0');
  const catsWithChildren = categories.filter((c) => c.children && c.children.length > 0);
  const topCats = categories.slice(0, 4);

  return (
    <div>
      {/* Slider with Banner */}
      <div className="slider-with-banner">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap -mx-4">
            {/* Slider Area */}
            <div className="w-full lg:w-2/3 px-4">
              <div className="slider-area relative overflow-hidden">
                <div className="slider-active">
                  {/* Slide 1 */}
                  <div className="single-slide align-center-left animation-style-01 relative" style={{ minHeight: '420px' }}>
                    <img
                      src={getImageUrl('2026/slider-1.jpg')}
                      alt="Sale Offer"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="slider-progress absolute top-0 left-0 h-1 bg-yellow-400" style={{ width: '30%' }}></div>
                    <div className="slider-content relative z-10 flex items-center min-h-[420px] p-10 md:p-16" style={{ background: 'rgba(0,0,0,0.08)' }}>
                      <div>
                        <h5 className="text-gray-700 text-lg font-medium mb-2">
                          {t.home.saleOffer} <span className="text-red-600 font-semibold">-20% {t.home.offThisWeek}</span>
                        </h5>
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">Chamcham Galaxy S9 | S9+</h2>
                        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                          {t.home.startingAt} <span className="text-red-600">$1209.00</span>
                        </h3>
                        <div className="default-btn slide-btn">
                          <Link
                            href="/products"
                            className="inline-block bg-gray-900 text-white px-8 py-3 font-semibold text-sm uppercase hover:bg-gray-800 transition-colors"
                          >
                            {t.home.shoppingNow}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Side Banners */}
            <div className="w-full lg:w-1/3 px-4 pt-4 lg:pt-0">
              <div className="li-banner text-center mb-4">
                <Link href="/products">
                  <img src={getImageUrl('2026/banner-2.jpg')} alt={t.home.specialOffer} className="w-full" />
                </Link>
              </div>
              <div className="li-banner text-center">
                <Link href="/products">
                  <img src={getImageUrl('2026/banner-3.jpg')} alt={t.home.newArrival} className="w-full" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Tab Area */}
      <div className="product-area pt-12 pb-10">
        <div className="container mx-auto px-4">
          <div className="border-b border-gray-200 mb-8">
            <ul className="nav li-product-menu flex gap-8">
              {(['new', 'bestseller', 'featured'] as const).map((tab) => (
                <li key={tab}>
                  <button
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-lg font-semibold uppercase transition-colors relative ${
                      activeTab === tab
                        ? 'text-yellow-500 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-yellow-500'
                        : 'text-gray-600 hover:text-yellow-500'
                    }`}
                  >
                    {tab === 'new' ? t.home.newArrival : tab === 'bestseller' ? t.home.bestseller : t.home.featuredProducts}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="tab-content">
            <div className="relative overflow-hidden">
              <div className="flex overflow-x-auto gap-4 pb-4 -mx-2 px-2 snap-x snap-mandatory scrollbar-hide">
                {tabProducts[activeTab].map((product) => (
                  <div key={product.id} className="min-w-[280px] md:min-w-[260px] snap-start">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static Banner Row */}
      <div className="li-static-banner pb-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap -mx-4">
            <div className="w-full md:w-1/3 px-4 text-center pb-4 md:pb-0">
              <div className="single-banner">
                <Link href="/products">
                  <img src={getImageUrl('2026/banner-4.jpg')} alt="Banner" className="w-full" />
                </Link>
              </div>
            </div>
            <div className="w-full md:w-1/3 px-4 text-center pb-4 md:pb-0">
              <div className="single-banner">
                <Link href="/products">
                  <img src={getImageUrl('2026/banner-5.jpg')} alt="Banner" className="w-full" />
                </Link>
              </div>
            </div>
            <div className="w-full md:w-1/3 px-4 text-center">
              <div className="single-banner">
                <Link href="/products">
                  <img src={getImageUrl('2026/banner-6.jpg')} alt="Banner" className="w-full" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Product Sections */}
      {topCats.slice(0, 2).map((cat) => (
        <section key={cat.id} className="product-area li-laptop-product py-10">
          <div className="container mx-auto px-4">
            <div className="li-section-title flex items-center justify-between mb-6 border-b border-gray-200 pb-3">
              <h2 className="text-2xl font-bold text-gray-900">
                <span>{cat.name}</span>
              </h2>
              {cat.children && cat.children.length > 0 && (
                <ul className="flex gap-4 text-sm text-gray-500">
                  {cat.children.slice(0, 3).map((child) => (
                    <li key={child.id}>
                      <Link href={`/categories/${child.slug}`} className="hover:text-yellow-500">
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-hide">
              {allProducts.slice(0, 6).map((product) => (
                <div key={product.id} className="min-w-[280px] md:min-w-[260px] snap-start">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Static Home Banner */}
      <div className="li-static-home py-8">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded" style={{ minHeight: '400px' }}>
            <img
              src={getImageUrl('2026/bg-banner-1.jpg')}
              alt={t.home.featuredProduct}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="relative z-10 flex items-center min-h-[400px] p-12 md:p-16" style={{ background: 'rgba(0,0,0,0.05)' }}>
              <div className="li-static-home-content max-w-lg">
                <p className="text-gray-700 text-lg mb-5">
                  {t.home.saleOffer} <span className="text-red-600 font-semibold">-20% {t.home.offThisWeek}</span>
                </p>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{t.home.featuredProduct}</h2>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Meito Accessories 2018</h2>
                <p className="text-gray-700 mb-8">
                  {t.home.startingAt} <span className="text-2xl text-red-600 font-medium">$1209.00</span>
                </p>
                <div className="default-btn">
                  <Link
                    href="/products"
                    className="inline-block bg-gray-900 text-white px-8 py-3 font-semibold text-sm uppercase hover:bg-gray-800 transition-colors"
                  >
                    {t.home.shoppingNow}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Products */}
      {catsWithChildren.length > 0 && (
        <section className="product-area li-trending-product py-10">
          <div className="container mx-auto px-4">
            <div className="border-b border-gray-200 mb-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  <span>{t.home.trendingProducts}</span>
                </h2>
                <ul className="flex gap-4 text-sm text-gray-500">
                  {catsWithChildren.slice(0, 3).map((cat, idx) => (
                    <li key={cat.id}>
                      <button
                        onClick={() => setTrendingTab(String(idx))}
                        className={`hover:text-yellow-500 ${trendingTab === String(idx) ? 'text-yellow-500 font-semibold' : ''}`}
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="tab-content">
              {catsWithChildren.slice(0, 3).map((cat, idx) => (
                <div key={cat.id} className={`${trendingTab === String(idx) ? 'block' : 'hidden'}`}>
                  <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-hide">
                    {allProducts.slice(idx * 4, idx * 4 + 6).map((product) => (
                      <div key={product.id} className="min-w-[280px] md:min-w-[260px] snap-start">
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bestsellers */}
      <section className="product-area li-laptop-product li-trendding-products best-sellers pb-10">
        <div className="container mx-auto px-4">
          <div className="li-section-title border-b border-gray-200 pb-3 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              <span>{t.home.bestsellers}</span>
            </h2>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-hide">
            {allProducts.slice(0, 6).map((product) => (
              <div key={product.id} className="min-w-[280px] md:min-w-[260px] snap-start">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
