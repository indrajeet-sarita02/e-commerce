'use client';

import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { EmptyState } from '@/components/shared/EmptyState';
import { Newspaper } from 'lucide-react';

export default function BlogPostPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[
        { label: 'Home', href: '/' },
        { label: 'Blog', href: '/blog' },
        { label: 'Post' },
      ]} />
      <EmptyState
        title="Blog coming soon"
        description="This article is not available yet."
        icon={<Newspaper className="h-16 w-16" />}
      />
    </div>
  );
}
