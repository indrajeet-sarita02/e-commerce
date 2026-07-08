'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { BrandForm } from '@/components/admin/forms/BrandForm';

export default function AdminBrandsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editBrand, setEditBrand] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: () => clientApi.get('brands').json<any>(),
  });
  const brands = data?.data || [];

  const deleteBrand = useMutation({
    mutationFn: (id: number) => clientApi.delete(`brands/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      toast.success('Brand deleted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Slug', accessorKey: 'slug' },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditBrand(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deleteBrand.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Brands</h1>
        <Button onClick={() => { setEditBrand(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> Add Brand</Button>
      </div>
      <DataTable columns={columns} data={brands} isLoading={isLoading} />
      <BrandForm open={formOpen} onOpenChange={setFormOpen} brand={editBrand} />
    </div>
  );
}
