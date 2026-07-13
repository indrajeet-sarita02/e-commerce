'use client';

import { useAuth, useLogout } from '@/hooks/use-auth';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ROUTES } from '@/lib/constants';
import {
  LayoutDashboard, Package, Grid3X3, Tags, ShoppingCart, Users,
  Image, FileText, MessageSquare,
  Shield, Key, Settings, BarChart3, Warehouse, Gift,
  Bell, LogOut, User, Menu, X, UserCog, Globe,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { languages, type LanguageCode } from '@/lib/i18n';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t, lang, setLanguage } = useTranslation();
  const { isAdmin, isLoading, isAuthenticated, user } = useAuth();
  const logout = useLogout();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const adminNav = [
    { label: t.admin.dashboard, href: ROUTES.ADMIN, icon: LayoutDashboard },
    { label: t.admin.products, href: ROUTES.ADMIN_PRODUCTS, icon: Package },
    { label: t.admin.categories, href: ROUTES.ADMIN_CATEGORIES, icon: Grid3X3 },
    { label: t.admin.brands, href: ROUTES.ADMIN_BRANDS, icon: Tags },
    { label: t.admin.orders, href: ROUTES.ADMIN_ORDERS, icon: ShoppingCart },
    { label: t.admin.users, href: '/admin/users', icon: UserCog },
    { label: t.admin.customers, href: ROUTES.ADMIN_CUSTOMERS, icon: Users },
    { label: t.admin.coupons, href: ROUTES.ADMIN_COUPONS, icon: Gift },
    { label: t.admin.banners, href: ROUTES.ADMIN_BANNERS, icon: Image },
    { label: t.admin.blog, href: ROUTES.ADMIN_BLOG, icon: FileText },
    { label: t.admin.cms, href: ROUTES.ADMIN_CMS, icon: FileText },
    { label: t.admin.reviews, href: ROUTES.ADMIN_REVIEWS, icon: MessageSquare },
    { label: t.admin.roles, href: ROUTES.ADMIN_ROLES, icon: Shield },
    { label: t.admin.permissions, href: ROUTES.ADMIN_PERMISSIONS, icon: Key },
    { label: t.admin.settings, href: ROUTES.ADMIN_SETTINGS, icon: Settings },
    { label: t.admin.reports, href: ROUTES.ADMIN_REPORTS, icon: BarChart3 },
    { label: t.admin.inventory, href: ROUTES.ADMIN_INVENTORY, icon: Warehouse },
  ];

  if (isLoading) return null;
  if (!isAuthenticated) {
    router.push(ROUTES.LOGIN);
    return null;
  }
  if (!isAdmin) {
    router.push('/');
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {mobileSidebar && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileSidebar(false)} />
          <aside className="fixed top-0 left-0 bottom-0 w-64 bg-gray-900 text-white z-50 overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <span className="text-lg font-bold">{t.admin.adminPanel}</span>
              <button onClick={() => setMobileSidebar(false)}><X className="h-5 w-5" /></button>
            </div>
            <nav className="p-4 space-y-1">
              {adminNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileSidebar(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                    <Icon className="h-4 w-4" /> {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <aside className="w-64 bg-gray-900 text-white hidden lg:flex lg:flex-col">
        <div className="p-4 border-b border-gray-700">
          <Link href={ROUTES.ADMIN} className="text-lg font-bold">{t.admin.adminPanel}</Link>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                <Icon className="h-4 w-4" /> {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b h-14 flex items-center justify-between px-4 lg:px-6 shrink-0">
          <button className="lg:hidden" onClick={() => setMobileSidebar(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-gray-100 text-sm"
              >
                <Globe className="h-4 w-4 text-gray-600" />
                <span className="text-gray-700 font-medium">{languages[lang].label}</span>
              </button>
              {langOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setLangOpen(false)} />
                  <div className="absolute right-0 mt-1 bg-white border border-gray-200 shadow-lg rounded-sm w-36 z-20">
                    {(Object.entries(languages) as [LanguageCode, typeof languages[LanguageCode]][]).map(([code, l]) => (
                      <button
                        key={code}
                        onClick={() => { setLanguage(code); setLangOpen(false); }}
                        className={`flex items-center gap-2 w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${lang === code ? 'text-yellow-500 font-semibold' : 'text-gray-700'}`}
                      >
                        {l.flag} {l.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <button className="p-2 rounded-full hover:bg-gray-100 relative">
              <Bell className="h-5 w-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full" />
            </button>
            <Link href={ROUTES.DASHBOARD_PROFILE} className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-gray-100 text-sm">
              <User className="h-4 w-4 text-gray-600" />
              <span className="text-gray-700 font-medium hidden sm:inline">{user?.name || t.admin.profile}</span>
            </Link>
            <button onClick={() => logout.mutate()} className="p-2 rounded-full hover:bg-gray-100" title={t.admin.logout}>
              <LogOut className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
