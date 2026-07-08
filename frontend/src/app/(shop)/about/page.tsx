'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Loader } from '@/components/shared/Loader';
import { Breadcrumb } from '@/components/shared/Breadcrumb';

export default function AboutPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['cms', 'about-us'],
    queryFn: () => clientApi.get('cms/about-us').json<any>(),
  });

  if (isLoading) return <Loader />;

  const page = data?.data;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'About Us' }]} />
      <div className="max-w-3xl mx-auto mt-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">{page?.title || 'About Us'}</h1>
        <div className="prose prose-gray max-w-none" dangerouslySetInnerHTML={{ __html: page?.content || '' }} />
      </div>
    </div>
  );
}
