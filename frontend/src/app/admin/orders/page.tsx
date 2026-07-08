'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ORDER_STATUS, ORDER_STATUS_COLORS } from '@/lib/constants';
import { useState } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';

export default function AdminOrdersPage() {
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page],
    queryFn: () => clientApi.get('orders', { searchParams: { page: page + 1, limit: 10 } }).json<any>(),
  });

  const orders = data?.data || [];
  const meta = data?.meta;

  const columns: ColumnDef<any>[] = [
    { header: 'Order #', accessorKey: 'orderNumber' },
    { header: 'Customer', accessorKey: 'user.name' },
    { header: 'Total', accessorFn: (row) => formatCurrency(Number(row.total)) },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${ORDER_STATUS_COLORS[row.original.status] || ''}`}>
          {ORDER_STATUS[row.original.status] || row.original.status}
        </span>
      ),
    },
    { header: 'Payment', accessorKey: 'paymentStatus', cell: ({ row }) => (
      <Badge variant={row.original.paymentStatus === 'paid' ? 'success' : row.original.paymentStatus === 'failed' ? 'destructive' : 'warning'}>
        {row.original.paymentStatus}
      </Badge>
    )},
    { header: 'Date', accessorFn: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <Link href={`/admin/orders/${row.original.id}`}>
          <Button variant="outline" size="sm">View</Button>
        </Link>
      ),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Orders</h1>
      <DataTable
        columns={columns}
        data={orders}
        pageCount={meta?.totalPages || 1}
        pageIndex={page}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
