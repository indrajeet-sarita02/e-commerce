'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-inventory', page],
    queryFn: () => clientApi.get('inventory', { searchParams: { page: page + 1, limit: 10 } }).json<any>(),
  });

  const { data: lowStockData } = useQuery({
    queryKey: ['admin-inventory-low-stock'],
    queryFn: () => clientApi.get('inventory/low-stock').json<any>(),
  });

  const inventory = data?.data || [];
  const lowStock = lowStockData?.data || [];
  const meta = data?.meta;

  const adjustStock = useMutation({
    mutationFn: ({ productId, stock }: { productId: number; stock: number }) =>
      clientApi.patch(`inventory/${productId}`, { json: { stock } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      toast.success('Stock adjusted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Product', accessorFn: (row) => row.product?.name },
    { header: 'SKU', accessorFn: (row) => row.product?.sku },
    {
      header: 'Stock',
      accessorKey: 'stock',
      cell: ({ row }) => {
        const stock = row.original.stock;
        const threshold = row.original.lowStockThreshold;
        return (
          <Badge variant={stock <= threshold ? 'destructive' : stock <= threshold * 2 ? 'warning' : 'success'}>
            {stock}
          </Badge>
        );
      },
    },
    { header: 'Reserved', accessorKey: 'reservedStock' },
    { header: 'Low Stock Threshold', accessorKey: 'lowStockThreshold' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Inventory</h1>
      </div>

      {lowStock.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="font-semibold text-red-800 mb-2">Low Stock Alerts ({lowStock.length})</h3>
          <div className="space-y-2">
            {lowStock.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span>{item.product?.name} (SKU: {item.product?.sku})</span>
                <span className="font-medium text-red-600">{item.stock} remaining</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        data={inventory}
        pageCount={meta?.totalPages || 1}
        pageIndex={page}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
