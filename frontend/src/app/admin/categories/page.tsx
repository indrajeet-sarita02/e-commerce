'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { CategoryForm } from '@/components/admin/forms/CategoryForm';

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => clientApi.get('categories').json<any>(),
  });
  const categories = data?.data || [];

  const toggleStatus = useMutation({
    mutationFn: (id: number) => clientApi.patch(`categories/${id}/status`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Status updated');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Slug', accessorKey: 'slug' },
    { header: 'Sort Order', accessorKey: 'sortOrder' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <Badge variant={row.original.status ? 'success' : 'secondary'}>
          {row.original.status ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditCategory(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" onClick={() => toggleStatus.mutate(row.original.id)}>Toggle</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Button onClick={() => { setEditCategory(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> Add Category</Button>
      </div>
      <DataTable columns={columns} data={categories} isLoading={isLoading} />
      <CategoryForm open={formOpen} onOpenChange={setFormOpen} category={editCategory} />
    </div>
  );
}
