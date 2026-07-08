import { create } from 'zustand';

interface UIState {
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isFilterOpen: boolean;
  toggleMobileMenu: () => void;
  toggleSearch: () => void;
  toggleFilter: () => void;
  closeAll: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isFilterOpen: false,
  toggleMobileMenu: () => set((s) => ({ isMobileMenuOpen: !s.isMobileMenuOpen })),
  toggleSearch: () => set((s) => ({ isSearchOpen: !s.isSearchOpen })),
  toggleFilter: () => set((s) => ({ isFilterOpen: !s.isFilterOpen })),
  closeAll: () => set({ isMobileMenuOpen: false, isSearchOpen: false, isFilterOpen: false }),
}));
