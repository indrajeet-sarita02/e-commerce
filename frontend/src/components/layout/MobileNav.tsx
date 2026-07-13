'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useUIStore } from '@/stores/ui-store';
import { useAuth } from '@/hooks/use-auth';
import { useLogout } from '@/hooks/use-auth';
import { ROUTES } from '@/lib/constants';
import { useTranslation } from '@/hooks/use-translation';

export function MobileNav() {
  const { t } = useTranslation();
  const { isMobileMenuOpen, toggleMobileMenu } = useUIStore();
  const { isAuthenticated, isAdmin } = useAuth();
  const logout = useLogout();

  if (!isMobileMenuOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="fixed inset-0 bg-black/50" onClick={toggleMobileMenu} />
      <div className="fixed top-0 left-0 bottom-0 w-72 bg-white shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <span className="text-lg font-bold text-primary-600">{t.nav.menu}</span>
          <button onClick={toggleMobileMenu}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="p-4 space-y-2">
          <Link href="/" onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
            {t.nav.home}
          </Link>
          <Link href={ROUTES.PRODUCTS} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
            {t.nav.shop}
          </Link>
          <Link href={ROUTES.BLOG} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
            {t.nav.blog}
          </Link>
          <Link href={ROUTES.ABOUT} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
            {t.nav.aboutUs}
          </Link>
          <Link href={ROUTES.CONTACT} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
            {t.nav.contact}
          </Link>
          <hr className="my-2" />
          {isAuthenticated ? (
            <>
              <Link href={ROUTES.DASHBOARD} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
                {t.nav.dashboard}
              </Link>
              <Link href={ROUTES.DASHBOARD_ORDERS} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
                {t.nav.orders}
              </Link>
              {isAdmin && (
                <Link href={ROUTES.ADMIN} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium text-orange-600 rounded-md hover:bg-orange-50">
                  {t.nav.adminPanel}
                </Link>
              )}
              <button
                onClick={() => { logout.mutate(); toggleMobileMenu(); }}
                className="block w-full text-left px-4 py-2 text-sm font-medium text-red-600 rounded-md hover:bg-red-50"
              >
                {t.nav.signOut}
              </button>
            </>
          ) : (
            <>
              <Link href={ROUTES.LOGIN} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
                {t.nav.signIn}
              </Link>
              <Link href={ROUTES.REGISTER} onClick={toggleMobileMenu} className="block px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100">
                {t.nav.createAccount}
              </Link>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}
