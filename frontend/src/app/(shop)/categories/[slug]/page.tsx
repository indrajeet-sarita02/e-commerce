'use client';

import { useParams } from 'next/navigation';
import { useCategoryBySlug, useProducts } from '@/hooks/use-products';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { Pagination } from '@/components/shared/Pagination';
import { useState } from 'react';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { data: categoryData, isLoading: catLoading } = useCategoryBySlug(slug);
  const [page, setPage] = useState(1);
  const { data: productsData, isLoading } = useProducts({
    category_id: categoryData?.data?.id,
    page,
    limit: 12,
  });

  const category = categoryData?.data;
  const products = productsData?.data || [];
  const meta = productsData?.meta;

  if (catLoading) return <PageLoader />;
  if (!category) return <div className="text-center py-20">Category not found</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[
        { label: 'Home', href: '/' },
        { label: 'Categories', href: '/categories' },
        { label: category.name },
      ]} />

      <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
      {category.description && (
        <p className="text-gray-500 mb-6">{category.description}</p>
      )}

      <ProductGrid products={products} isLoading={isLoading} />
      {meta && (
        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
