'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { BlogForm } from '@/components/admin/forms/BlogForm';

export default function AdminBlogPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editPost, setEditPost] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: () => clientApi.get('blog').json<any>(),
  });
  const posts = data?.data || [];

  const toggleStatus = useMutation({
    mutationFn: (id: number) => clientApi.patch(`blog/${id}/status`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
      toast.success('Status updated');
    },
  });

  const deletePost = useMutation({
    mutationFn: (id: number) => clientApi.delete(`blog/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
      toast.success('Post deleted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Title', accessorKey: 'title' },
    { header: 'Slug', accessorKey: 'slug' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'published' ? 'success' : row.original.status === 'draft' ? 'warning' : 'secondary'}>
          {row.original.status}
        </Badge>
      ),
    },
    { header: 'Date', accessorFn: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditPost(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" onClick={() => toggleStatus.mutate(row.original.id)}>Toggle Status</Button>
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deletePost.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Blog Posts</h1>
        <Button onClick={() => { setEditPost(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> New Post</Button>
      </div>
      <DataTable columns={columns} data={posts} isLoading={isLoading} />
      <BlogForm open={formOpen} onOpenChange={setFormOpen} post={editPost} />
    </div>
  );
}
