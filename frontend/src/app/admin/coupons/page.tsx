'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { CouponForm } from '@/components/admin/forms/CouponForm';

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editCoupon, setEditCoupon] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-coupons', page],
    queryFn: () => clientApi.get('coupons', { searchParams: { page: page + 1, limit: 10 } }).json<any>(),
  });
  const coupons = data?.data || [];
  const meta = data?.meta;

  const deleteCoupon = useMutation({
    mutationFn: (id: number) => clientApi.delete(`coupons/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon deleted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Code', accessorKey: 'code' },
    { header: 'Type', accessorKey: 'type' },
    {
      header: 'Value',
      accessorFn: (row) => row.type === 'percentage' ? `${row.value}%` : formatCurrency(Number(row.value)),
    },
    { header: 'Usage', accessorFn: (row) => `${row.usedCount || 0}/${row.usageLimit || '∞'}` },
    { header: 'Expires', accessorFn: (row) => formatDate(row.expiresAt) },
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
          <Button variant="outline" size="sm" onClick={() => { setEditCoupon(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deleteCoupon.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Button onClick={() => { setEditCoupon(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> Add Coupon</Button>
      </div>
      <DataTable columns={columns} data={coupons} pageCount={meta?.totalPages || 1} pageIndex={page} onPageChange={setPage} isLoading={isLoading} />
      <CouponForm open={formOpen} onOpenChange={setFormOpen} coupon={editCoupon} />
    </div>
  );
}
