'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useSearch } from '@/hooks/use-products';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { Input } from '@/components/ui/input';
import { Search as SearchIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/use-debounce';

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 300);

  const { data, isLoading } = useSearch(debouncedQuery);
  const products = data?.data || [];

  useEffect(() => {
    if (debouncedQuery && debouncedQuery !== initialQuery) {
      router.push(`/search?q=${encodeURIComponent(debouncedQuery)}`, { scroll: false });
    }
  }, [debouncedQuery, initialQuery, router]);

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />

      <div className="max-w-xl mx-auto mb-8">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Search products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 h-12 text-lg"
            autoFocus
          />
        </div>
      </div>

      {debouncedQuery && (
        <p className="text-gray-500 mb-6">
          {isLoading ? 'Searching...' : `${products.length} results for "${debouncedQuery}"`}
        </p>
      )}

      <ProductGrid products={products} isLoading={isLoading} />
    </div>
  );
}
