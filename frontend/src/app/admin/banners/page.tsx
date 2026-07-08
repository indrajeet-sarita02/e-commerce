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
import { BannerForm } from '@/components/admin/forms/BannerForm';

export default function AdminBannersPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editBanner, setEditBanner] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => clientApi.get('banners').json<any>(),
  });
  const banners = data?.data || [];

  const toggleStatus = useMutation({
    mutationFn: (id: number) => clientApi.patch(`banners/${id}/status`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
      toast.success('Status updated');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Title', accessorKey: 'title' },
    { header: 'Type', accessorKey: 'type' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <Badge variant={row.original.status ? 'success' : 'secondary'}>
          {row.original.status ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    { header: 'Sort Order', accessorKey: 'sortOrder' },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditBanner(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" onClick={() => toggleStatus.mutate(row.original.id)}>Toggle</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Banners</h1>
        <Button onClick={() => { setEditBanner(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> Add Banner</Button>
      </div>
      <DataTable columns={columns} data={banners} isLoading={isLoading} />
      <BannerForm open={formOpen} onOpenChange={setFormOpen} banner={editBanner} />
    </div>
  );
}
