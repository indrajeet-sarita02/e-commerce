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
import { CMSForm } from '@/components/admin/forms/CMSForm';

export default function AdminCMSPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editPage, setEditPage] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cms'],
    queryFn: () => clientApi.get('cms').json<any>(),
  });
  const pages = data?.data || [];

  const deletePage = useMutation({
    mutationFn: (id: number) => clientApi.delete(`cms/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms'] });
      toast.success('Page deleted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Title', accessorKey: 'title' },
    { header: 'Slug', accessorKey: 'slug' },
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
          <Button variant="outline" size="sm" onClick={() => { setEditPage(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deletePage.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">CMS Pages</h1>
        <Button onClick={() => { setEditPage(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> New Page</Button>
      </div>
      <DataTable columns={columns} data={pages} isLoading={isLoading} />
      <CMSForm open={formOpen} onOpenChange={setFormOpen} page={editPage} />
    </div>
  );
}
