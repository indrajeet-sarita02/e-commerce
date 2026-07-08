'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { formatDate } from '@/lib/utils';
import { Calendar, User } from 'lucide-react';

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;

  const { data, isLoading } = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => clientApi.get(`blog/${slug}`).json<any>(),
    enabled: !!slug,
  });

  const post = data?.data;

  if (isLoading) return <PageLoader />;
  if (!post) return <div className="text-center py-20">Post not found</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Breadcrumb items={[
        { label: 'Home', href: '/' },
        { label: 'Blog', href: '/blog' },
        { label: post.title },
      ]} />

      <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
      <div className="flex items-center gap-4 text-sm text-gray-500 mb-8">
        <span className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          {formatDate(post.publishedAt || post.createdAt)}
        </span>
        {post.author && (
          <span className="flex items-center gap-1">
            <User className="h-4 w-4" />
            {post.author.name}
          </span>
        )}
      </div>

      {post.featuredImage && (
        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-8">
          <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: post.content }} />
    </div>
  );
}
