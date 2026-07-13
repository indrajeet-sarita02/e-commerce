'use client';

import Link from 'next/link';
import { Search, Heart, ShoppingCart, ChevronDown, User, LogOut, Phone, X, Menu } from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useCartStore } from '@/stores/cart-store';
import { useAuth, useLogout } from '@/hooks/use-auth';
import { useCategories } from '@/hooks/use-products';
import { ROUTES } from '@/lib/constants';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getImageUrl, formatCurrency } from '@/lib/utils';
import { useTranslation } from '@/hooks/use-translation';
import { languages, type LanguageCode } from '@/lib/i18n';

export function Header() {
  const { t, lang, setLanguage } = useTranslation();
  const { toggleMobileMenu, isMobileMenuOpen } = useUIStore();
  const cartItems = useCartStore((s) => s.items);
  const { isAuthenticated, user } = useAuth();
  const logout = useLogout();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('0');
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const q = encodeURIComponent(searchQuery.trim());
      const cat = selectedCategory !== '0' ? `&category_id=${selectedCategory}` : '';
      router.push(`/search?q=${q}${cat}`);
    }
  };

  return (
    <header>
      {/* Begin Header Top Area */}
      <div className="bg-[#f8f9f9] text-gray-800 text-xs border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between h-10">
            <div className="w-full md:w-1/3 lg:w-1/4">
              <ul className="phone-wrap flex items-center gap-1">
                <li>
                  <span className="text-gray-600">{t.header.telephoneEnquiry}</span>
                  <a href="tel:+123123321345" className="text-gray-800 hover:text-yellow-500 ml-1">(+123) 123 321 345</a>
                </li>
              </ul>
            </div>
            <div className="w-full md:w-2/3 lg:w-3/4">
              <ul className="ht-menu flex items-center justify-end gap-4">
                {/* Setting */}
                <li className="relative group">
                  <div className="ht-setting-trigger cursor-pointer flex items-center gap-1 hover:text-yellow-500">
                    <span>{t.header.setting}</span>
                    <ChevronDown className="h-3 w-3" />
                  </div>
                  <div className="setting ht-setting absolute right-0 top-full mt-1 bg-white text-gray-700 shadow-lg rounded-sm w-40 z-50 hidden group-hover:block">
                    <ul className="ht-setting-list py-1">
                      <li><Link href={ROUTES.DASHBOARD} className="block px-4 py-2 hover:bg-gray-100">{t.nav.myAccount}</Link></li>
                      <li><Link href={ROUTES.CHECKOUT} className="block px-4 py-2 hover:bg-gray-100">{t.nav.checkout}</Link></li>
                      <li><Link href={ROUTES.LOGIN} className="block px-4 py-2 hover:bg-gray-100">{t.nav.signIn}</Link></li>
                    </ul>
                  </div>
                </li>
                {/* Currency */}
                <li className="relative group">
                  <span className="currency-selector-wrapper text-gray-500">{t.header.currency} :</span>
                  <div className="ht-currency-trigger cursor-pointer inline-flex items-center gap-1 hover:text-yellow-500 ml-1">
                    <span>USD $</span>
                    <ChevronDown className="h-3 w-3" />
                  </div>
                  <div className="currency ht-currency absolute right-0 top-full mt-1 bg-white text-gray-700 shadow-lg rounded-sm w-32 z-50 hidden group-hover:block">
                    <ul className="ht-setting-list py-1">
                      <li><button className="block w-full text-left px-4 py-2 hover:bg-gray-100">EUR &euro;</button></li>
                      <li className="active"><button className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-yellow-500">USD $</button></li>
                    </ul>
                  </div>
                </li>
                {/* Language */}
                <li className="relative group">
                  <span className="language-selector-wrapper text-gray-500">{t.header.language} :</span>
                  <div className="ht-language-trigger cursor-pointer inline-flex items-center gap-1 hover:text-yellow-500 ml-1">
                    <span>{languages[lang].label}</span>
                    <ChevronDown className="h-3 w-3" />
                  </div>
                  <div className="language ht-language absolute right-0 top-full mt-1 bg-white text-gray-700 shadow-lg rounded-sm w-36 z-50 hidden group-hover:block">
                    <ul className="ht-setting-list py-1">
                      {(Object.entries(languages) as [LanguageCode, typeof languages[LanguageCode]][]).map(([code, l]) => (
                        <li key={code}>
                          <button
                            onClick={() => setLanguage(code)}
                            className={`flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 ${lang === code ? 'text-yellow-500' : ''}`}
                          >
                            {l.flag} {l.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      {/* Header Top Area End Here */}

      {/* Begin Header Middle Area */}
      <div className="bg-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center py-6">
            {/* Logo */}
            <div className="w-1/2 lg:w-1/4">
              <div className="logo">
                <Link href="/">
                  <img
                    src={getImageUrl('2026/logo-1.jpg')}
                    alt="LIMUPA"
                    className="max-h-12"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <span className="text-3xl font-bold text-gray-900 hidden">LIMUPA</span>
                </Link>
              </div>
            </div>
            {/* Header Middle Right */}
            <div className="w-full lg:w-3/4 lg:pl-0 mt-4 lg:mt-0">
              <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
                {/* Searchbox */}
                <form onSubmit={handleSearch} className="hm-searchbox flex w-full lg:flex-1 bg-white rounded-sm overflow-hidden border border-gray-200">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="nice-select select-search-category bg-gray-50 text-gray-700 text-sm px-3 py-2.5 border-r border-gray-200 outline-none hidden md:block min-w-[100px]"
                  >
                    <option value="0">{t.header.allCategories}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={t.header.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-4 py-2.5 text-sm outline-none text-gray-700"
                  />
                  <button type="submit" className="li-btn bg-[#fed700] text-gray-900 px-6 hover:bg-yellow-500 transition-colors flex items-center justify-center">
                    <Search className="h-4 w-4" />
                  </button>
                </form>
                {/* Header Middle Right Icons */}
                <div className="header-middle-right flex-shrink-0">
                  <ul className="hm-menu flex items-center gap-5">
                    {/* Wishlist */}
                    <li className="hm-wishlist">
                      <Link href={ROUTES.WISHLIST} className="flex flex-col items-center text-gray-900 hover:text-gray-700 relative">
                        <Heart className="h-5 w-5" />
                        <span className="cart-item-count wishlist-item-count absolute -top-2 -right-2 bg-gray-900 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold">0</span>
                        <span className="text-[10px] mt-2 hidden md:inline">{t.header.wishlist}</span>
                      </Link>
                    </li>
                    {/* Mini Cart */}
                    <li className="hm-minicart relative group">
                      <div className="hm-minicart-trigger cursor-pointer">
                        <div className="flex flex-col items-center text-gray-900 hover:text-gray-700 relative">
                          <ShoppingCart className="h-5 w-5" />
                          {cartCount > 0 && (
                            <span className="cart-item-count absolute -top-2 -right-2 bg-gray-900 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold">{cartCount}</span>
                          )}
                        </div>
                        <span className="item-text text-sm font-semibold text-gray-900 hidden lg:inline">
                          {formatCurrency(cartTotal)}
                          <span className="cart-item-count ml-1">({cartCount})</span>
                        </span>
                      </div>
                      <span></span>
                      <div className="minicart fixed left-1/2 -translate-x-1/2 top-0 mt-14 bg-white shadow-xl z-[100] rounded-sm w-[320px] hidden group-hover:block">
                        {cartItems.length > 0 ? (
                          <>
                            <ul className="minicart-product-list max-h-60 overflow-y-auto p-4 space-y-4">
                              {cartItems.map((item) => (
                                <li key={item.id} className="flex gap-3 border-b border-gray-100 pb-4 last:border-b-0 last:pb-0">
                                  <Link href={`/products/${item.product?.slug}`} className="minicart-product-image flex-shrink-0 w-16 h-16 bg-gray-100">
                                    <img
                                      src={getImageUrl(item.product?.images?.[0]?.url)}
                                      alt={item.product?.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </Link>
                                  <div className="minicart-product-details flex-1 min-w-0">
                                    <h6 className="text-sm font-medium text-gray-900 truncate">
                                      <Link href={`/products/${item.product?.slug}`} className="hover:text-yellow-500">{item.product?.name}</Link>
                                    </h6>
                                    <span className="text-sm text-gray-600">{formatCurrency(item.product?.price || 0)} x {item.quantity}</span>
                                  </div>
                                  <button
                                    onClick={() => useCartStore.getState().removeItem(item.id)}
                                    className="close text-gray-400 hover:text-red-500 flex-shrink-0"
                                    title="Remove"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                            <p className="minicart-total px-4 py-3 border-t border-gray-100 text-sm font-semibold text-gray-900 flex justify-between">
                              {t.header.subtotal}: <span>{formatCurrency(cartTotal)}</span>
                            </p>
                            <div className="minicart-button p-4 pt-0 space-y-2">
                              <Link href={ROUTES.CART} className="li-button li-button-fullwidth li-button-dark block w-full text-center bg-gray-900 text-white py-2.5 text-sm font-semibold uppercase hover:bg-gray-800 transition-colors">
                                <span>{t.header.viewFullCart}</span>
                              </Link>
                              <Link href={ROUTES.CHECKOUT} className="li-button li-button-fullwidth block w-full text-center bg-[#fed700] text-gray-900 py-2.5 text-sm font-semibold uppercase hover:bg-yellow-500 transition-colors">
                                <span>{t.nav.checkout}</span>
                              </Link>
                            </div>
                          </>
                        ) : (
                          <div className="p-6 text-center text-gray-500 text-sm">{t.header.yourCartIsEmpty}</div>
                        )}
                      </div>
                    </li>
                    {/* User */}
                    <li className="hidden md:block">
                      {isAuthenticated ? (
                        <div className="flex items-center gap-2">
                          <Link href={ROUTES.DASHBOARD} className="flex flex-col items-center text-gray-900 hover:text-gray-700">
                            <User className="h-5 w-5" />
                            <span className="text-[10px] mt-0.5">{user?.name?.split(' ')[0]}</span>
                          </Link>
                          <button onClick={() => logout.mutate()} className="text-gray-900 hover:text-gray-700" title={t.nav.signOut}>
                            <LogOut className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <Link href={ROUTES.LOGIN} className="flex flex-col items-center text-gray-900 hover:text-gray-700">
                          <User className="h-5 w-5" />
                          <span className="text-[10px] mt-0.5">{t.nav.signIn}</span>
                        </Link>
                      )}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Header Middle Area End Here */}

      {/* Begin Header Bottom Area */}
      <div className="header-bottom header-sticky bg-[#fed700] sticky top-0 z-50 hidden lg:block mb-5">
        <div className="container mx-auto px-4">
          <div className="hb-menu">
            <nav>
              <ul className="flex items-center">
                <li><Link href="/" className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.home}</Link></li>
                <li><Link href={ROUTES.PRODUCTS} className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.shop}</Link></li>
                <li><Link href={ROUTES.BLOG} className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.blog}</Link></li>
                <li><Link href={ROUTES.ABOUT} className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.aboutUs}</Link></li>
                <li><Link href={ROUTES.CONTACT} className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.contact}</Link></li>
                <li><Link href={ROUTES.PRODUCTS} className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.smartwatch}</Link></li>
                <li><Link href={ROUTES.PRODUCTS} className="px-4 py-3.5 text-sm text-gray-800 hover:text-white transition-colors inline-block border-r border-yellow-600/30 font-medium">{t.nav.accessories}</Link></li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
      {/* Header Bottom Area End Here */}

      {/* Begin Mobile Menu Area */}
      <div className="mobile-menu-area lg:hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <button onClick={toggleMobileMenu} className="text-gray-900">
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <form onSubmit={handleSearch} className="flex flex-1 mx-4">
              <input
                type="text"
                placeholder={t.header.searchProduct}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2 text-sm outline-none rounded-l-sm border border-gray-300"
              />
              <button type="submit" className="bg-[#fed700] text-gray-900 px-4 py-2 rounded-r-sm">
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
          {isMobileMenuOpen && (
            <div className="mobile-menu bg-white shadow-lg rounded-sm mb-4 p-4 border border-gray-200">
              <ul className="space-y-2">
                <li><Link href="/" className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.home}</Link></li>
                <li><Link href={ROUTES.PRODUCTS} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.shop}</Link></li>
                <li><Link href={ROUTES.BLOG} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.blog}</Link></li>
                <li><Link href={ROUTES.ABOUT} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.aboutUs}</Link></li>
                <li><Link href={ROUTES.CONTACT} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.contact}</Link></li>
                <li><Link href={ROUTES.PRODUCTS} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.smartwatch}</Link></li>
                <li><Link href={ROUTES.PRODUCTS} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.accessories}</Link></li>
                {isAuthenticated ? (
                  <>
                    <li><Link href={ROUTES.DASHBOARD} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.myAccount}</Link></li>
                    <li><button onClick={() => logout.mutate()} className="block w-full text-left py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.signOut}</button></li>
                  </>
                ) : (
                  <li><Link href={ROUTES.LOGIN} className="block py-2 text-sm text-gray-700 hover:text-yellow-500 border-b border-gray-100">{t.nav.signIn}</Link></li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
      {/* Mobile Menu Area End Here */}
    </header>
  );
}
