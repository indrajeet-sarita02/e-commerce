'use client';

import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { EmptyState } from '@/components/shared/EmptyState';
import { Newspaper } from 'lucide-react';

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />
      <h1 className="text-3xl font-bold mb-8">Blog</h1>
      <EmptyState
        title="Blog coming soon"
        description="We are working on exciting articles. Check back later!"
        icon={<Newspaper className="h-16 w-16" />}
      />
    </div>
  );
}
