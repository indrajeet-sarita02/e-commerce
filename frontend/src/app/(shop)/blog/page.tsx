'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';
import { Calendar } from 'lucide-react';

export default function BlogPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['blog'],
    queryFn: () => clientApi.get('blog').json<any>(),
  });

  const posts = data?.data || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />
      <h1 className="text-3xl font-bold mb-8">Blog</h1>

      {isLoading ? (
        <PageLoader />
      ) : posts.length === 0 ? (
        <EmptyState title="No blog posts yet" description="Check back later for new articles." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post: any) => (
            <Link key={post.id} href={`/blog/${post.slug}`}>
              <Card className="h-full hover:shadow-lg transition-shadow">
                {post.featuredImage && (
                  <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                    <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <CardContent className="p-4">
                  <h2 className="font-semibold mb-2 line-clamp-2">{post.title}</h2>
                  {post.excerpt && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-3">{post.excerpt}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar className="h-3 w-3" />
                    {formatDate(post.publishedAt || post.createdAt)}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
