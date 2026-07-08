'use client';

import { useState } from 'react';
import { useProducts } from '@/hooks/use-products';
import { ProductCard } from '@/components/product/ProductCard';
import { Pagination } from '@/components/shared/Pagination';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { SORT_OPTIONS, ITEMS_PER_PAGE } from '@/lib/constants';
import { LayoutGrid, List } from 'lucide-react';

export default function ProductsPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [sort, setSort] = useState('created_at_desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data, isLoading } = useProducts({ ...filters, sort, page, limit: ITEMS_PER_PAGE });
  const products = data?.data || [];
  const meta = data?.meta;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-gray-100 py-3">
        <div className="container mx-auto px-4">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Products' }]} />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Banner */}
        <div className="relative h-32 bg-gradient-to-r from-gray-800 to-gray-700 rounded mb-8 flex items-center px-8">
          <h1 className="text-2xl font-bold text-white">Products</h1>
        </div>

        {/* Shop Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <ul className="flex items-center gap-1 border border-gray-300 rounded">
              <li>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-yellow-400 text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                  title="Grid View"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </li>
              <li>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-yellow-400 text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                  title="List View"
                >
                  <List className="h-4 w-4" />
                </button>
              </li>
            </ul>
            <p className="text-sm text-gray-500">
              Showing 1 to {Math.min(ITEMS_PER_PAGE, meta?.total || ITEMS_PER_PAGE)} of {meta?.total || 0}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Sort by:</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-gray-300 px-3 py-2 text-sm outline-none focus:border-yellow-400"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Products */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-gray-200 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-1" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No products found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          <div className={viewMode === 'grid'
            ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
            : 'space-y-4'
          }>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
