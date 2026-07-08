'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';

export default function AdminCustomersPage() {
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', page],
    queryFn: () => clientApi.get('admin/customers', { searchParams: { page: page + 1, limit: 10 } }).json<any>(),
  });

  const customers = data?.data || [];
  const meta = data?.meta;

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Phone', accessorKey: 'phone' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'active' ? 'success' : row.original.status === 'suspended' ? 'destructive' : 'secondary'}>
          {row.original.status}
        </Badge>
      ),
    },
    { header: 'Orders', accessorFn: (row) => row._count?.orders || 0 },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <Link href={`/admin/customers/${row.original.id}`}>
          <Button variant="outline" size="sm">View</Button>
        </Link>
      ),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Customers</h1>
      <DataTable
        columns={columns}
        data={customers}
        pageCount={meta?.totalPages || 1}
        pageIndex={page}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
