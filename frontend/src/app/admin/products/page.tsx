'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';

export default function AdminProductsPage() {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page],
    queryFn: () => clientApi.get('products', { searchParams: { page: page + 1, limit: 10, _admin: 'true' } }).json<any>(),
  });

  const products = data?.data || [];
  const meta = data?.meta;

  const deleteProduct = useMutation({
    mutationFn: (id: number) => clientApi.delete(`products/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product deleted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'SKU', accessorKey: 'sku' },
    { header: 'Price', accessorFn: (row) => formatCurrency(Number(row.price)) },
    { header: 'Stock', accessorKey: 'stock' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'active' ? 'success' : row.original.status === 'draft' ? 'warning' : 'secondary'}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Link href={`/admin/products/${row.original.id}`}>
            <Button variant="outline" size="sm">Edit</Button>
          </Link>
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deleteProduct.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link href="/admin/products/new">
          <Button><Plus className="h-4 w-4 mr-1" /> Add Product</Button>
        </Link>
      </div>
      <DataTable
        columns={columns}
        data={products}
        pageCount={meta?.totalPages || 1}
        pageIndex={page}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
