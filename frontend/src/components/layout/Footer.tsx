'use client';

import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import { useState } from 'react';
import { toast } from 'sonner';
import { clientApi } from '@/lib/api';

const SOCIAL_LINKS = [
  { name: 'twitter', icon: '𝕏', href: 'https://twitter.com/' },
  { name: 'rss', icon: '☰', href: 'https://rss.com/' },
  { name: 'google-plus', icon: 'G+', href: 'https://www.plus.google.com/' },
  { name: 'facebook', icon: 'f', href: 'https://www.facebook.com/' },
  { name: 'youtube', icon: '▶', href: 'https://www.youtube.com/' },
  { name: 'instagram', icon: '◻', href: 'https://www.instagram.com/' },
];

const BOTTOM_LINKS = [
  { label: 'Online Shopping', href: ROUTES.PRODUCTS },
  { label: 'Promotions', href: ROUTES.PRODUCTS },
  { label: 'My Orders', href: ROUTES.DASHBOARD_ORDERS },
  { label: 'Help', href: ROUTES.FAQ },
  { label: 'Customer Service', href: ROUTES.CONTACT },
  { label: 'Support', href: ROUTES.CONTACT },
  { label: 'Most Populars', href: ROUTES.PRODUCTS },
  { label: 'New Arrivals', href: ROUTES.PRODUCTS },
  { label: 'Special Products', href: ROUTES.PRODUCTS },
  { label: 'Manufacturers', href: ROUTES.PRODUCTS },
  { label: 'Our Stores', href: ROUTES.CONTACT },
  { label: 'Shipping', href: ROUTES.FAQ },
  { label: 'Payments', href: ROUTES.FAQ },
  { label: 'Warantee', href: ROUTES.FAQ },
  { label: 'Refunds', href: ROUTES.FAQ },
  { label: 'Checkout', href: ROUTES.CHECKOUT },
  { label: 'Discount', href: ROUTES.PRODUCTS },
  { label: 'Policy Shipping', href: ROUTES.FAQ },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribing(true);
    try {
      await clientApi.post('newsletter/subscribe', { json: { email } }).json();
      toast.success('Subscribed successfully!');
      setEmail('');
    } catch {
      toast.error('Failed to subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="footer bg-[#f7f7f7] border-t border-gray-200">
      {/* Begin Footer Static Top Area - Shipping */}
      <div className="bg-white border-b border-dashed border-gray-200">
        <div className="container mx-auto px-4">
          <div className="footer-shipping py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { img: 'shipping-1.png', title: 'Free Delivery', desc: 'And free returns. See checkout for delivery dates.' },
                { img: 'shipping-2.png', title: 'Safe Payment', desc: "Pay with the world's most popular and secure payment methods." },
                { img: 'shipping-3.png', title: 'Shop with Confidence', desc: 'Our Buyer Protection covers your purchasefrom click to delivery.' },
                { img: 'shipping-4.png', title: '24/7 Help Center', desc: 'Have a question? Call a Specialist or chat online.' },
              ].map((item) => (
                <div key={item.title} className="li-shipping-inner-box flex items-center gap-4">
                  <div className="shipping-icon flex-shrink-0">
                    <img
                      src={getImageUrl(`2026/${item.img}`)}
                      alt={item.title}
                      className="h-12 w-12 object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </div>
                  <div className="shipping-text">
                    <h2 className="text-base font-semibold text-gray-800">{item.title}</h2>
                    <p className="text-sm text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Footer Static Top Area End Here */}

      {/* Begin Footer Static Middle Area */}
      <div className="bg-[#f7f7f7]">
        <div className="container mx-auto px-4">
          <div className="footer-logo-wrap border-b border-dashed border-gray-200 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-8">
              {/* Logo + Info + Contact */}
              <div className="md:col-span-2 lg:col-span-2">
                <div className="footer-logo mb-4">
                  <img
                    src={getImageUrl('2026/logo-1.jpg')}
                    alt="Footer Logo"
                    className="max-h-10 mb-4"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <span className="text-2xl font-bold text-gray-800 mb-4 hidden">LIMUPA</span>
                  <p className="info text-sm leading-relaxed text-gray-500 max-w-md">
                    We are a team of designers and developers that create high quality HTML Template &amp; Woocommerce, Shopify Theme.
                  </p>
                </div>
                <ul className="des space-y-3 text-sm mt-6">
                  <li className="text-gray-500">
                    <span className="text-gray-800 text-xs font-semibold uppercase">Address: </span>
                    6688 Princess Road, London, Greater London BAS 23JK, UK
                  </li>
                  <li className="text-gray-500">
                    <span className="text-gray-800 text-xs font-semibold uppercase">Phone: </span>
                    <a href="tel:+123123321345" className="text-gray-500 hover:text-yellow-500">(+123) 123 321 345</a>
                  </li>
                  <li className="text-gray-500">
                    <span className="text-gray-800 text-xs font-semibold uppercase">Email: </span>
                    <a href="mailto:info@yourdomain.com" className="text-gray-500 hover:text-yellow-500">info@yourdomain.com</a>
                  </li>
                </ul>
              </div>

              {/* Product Links */}
              <div className="md:col-span-1">
                <div className="footer-block">
                  <h3 className="footer-block-title text-gray-800 text-lg font-medium mb-4">Product</h3>
                  <ul className="space-y-1 text-sm">
                    <li><Link href={ROUTES.PRODUCTS} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">Prices drop</Link></li>
                    <li><Link href={ROUTES.PRODUCTS} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">New products</Link></li>
                    <li><Link href={ROUTES.PRODUCTS} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">Best sales</Link></li>
                    <li><Link href={ROUTES.CONTACT} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">Contact us</Link></li>
                  </ul>
                </div>
              </div>

              {/* Our Company Links */}
              <div className="md:col-span-1">
                <div className="footer-block">
                  <h3 className="footer-block-title text-gray-800 text-lg font-medium mb-4">Our company</h3>
                  <ul className="space-y-1 text-sm">
                    <li><Link href={ROUTES.FAQ} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">Delivery</Link></li>
                    <li><Link href={ROUTES.FAQ} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">Legal Notice</Link></li>
                    <li><Link href={ROUTES.ABOUT} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">About us</Link></li>
                    <li><Link href={ROUTES.CONTACT} className="text-gray-500 hover:text-gray-800 hover:underline transition-all">Contact us</Link></li>
                  </ul>
                </div>
              </div>

              {/* Follow Us + Newsletter */}
              <div className="md:col-span-2 lg:col-span-2">
                <div className="footer-block">
                  <h3 className="footer-block-title text-gray-800 text-lg font-medium mb-4">Follow Us</h3>
                  <ul className="social-link flex flex-wrap gap-2">
                    {SOCIAL_LINKS.map((social) => (
                      <li key={social.name}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 text-gray-600 hover:bg-[#fed700] hover:text-gray-900 transition-colors text-sm font-bold"
                          title={social.name}
                        >
                          {social.icon}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                {/* Newsletter */}
                <div className="footer-newsletter mt-6">
                  <h4 className="text-gray-800 font-medium text-base mb-4">Sign up to newsletter</h4>
                  <form
                    onSubmit={handleSubscribe}
                    className="footer-subscribe-form flex max-w-md"
                  >
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="flex-1 px-4 py-2.5 text-sm text-gray-700 outline-none bg-white border border-gray-200"
                    />
                    <button
                      type="submit"
                      disabled={subscribing}
                      className="bg-[#fed700] text-gray-900 px-6 py-2.5 text-sm font-semibold uppercase hover:bg-yellow-500 transition-colors disabled:opacity-50"
                    >
                      {subscribing ? '...' : 'Subscribe'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Footer Static Middle Area End Here */}

      {/* Begin Footer Static Bottom Area */}
      <div className="bg-[#f7f7f7]">
        <div className="container mx-auto px-4 py-10">
          {/* Footer Links */}
          <div className="footer-links mb-6">
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-500">
              {BOTTOM_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-gray-800 transition-colors whitespace-nowrap">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          {/* Payment Icons */}
          <div className="copyright text-center mb-4">
            <Link href="#">
              <img
                src={getImageUrl('2026/payment-1.png')}
                alt="Payment methods"
                className="inline-block max-h-8"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </Link>
          </div>
          {/* Copyright */}
          <div className="copyright text-center text-xs text-gray-500">
            <span>
              <a href="https://www.templateshub.net" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-yellow-500">Templates Hub</a>
            </span>
          </div>
        </div>
      </div>
      {/* Footer Static Bottom Area End Here */}
    </footer>
  );
}
