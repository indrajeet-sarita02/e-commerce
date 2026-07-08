'use client';

import { useCategories } from '@/hooks/use-products';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function CategoriesPage() {
  const { data, isLoading } = useCategories();
  const categories = data?.data || [];

  if (isLoading) return <PageLoader />;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Categories' }]} />
      <h1 className="text-3xl font-bold mb-8">Categories</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((cat: any) => (
          <Link key={cat.id} href={`/categories/${cat.slug}`}>
            <Card className="h-full hover:shadow-lg transition-shadow group">
              <CardContent className="p-6">
                <h2 className="font-semibold text-lg mb-2 group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{cat.description}</p>
                )}
                <span className="text-sm text-primary-600 flex items-center gap-1">
                  Browse <ArrowRight className="h-3 w-3" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
