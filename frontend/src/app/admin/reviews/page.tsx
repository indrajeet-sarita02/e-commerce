'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/review/StarRating';
import type { ColumnDef } from '@tanstack/react-table';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => clientApi.get('reviews').json<any>(),
  });
  const reviews = data?.data || [];

  const moderateReview = useMutation({
    mutationFn: ({ id, isApproved }: { id: number; isApproved: boolean }) =>
      clientApi.patch(`reviews/${id}`, { json: { isApproved } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success('Review updated');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Product', accessorKey: 'product.name' },
    { header: 'Customer', accessorKey: 'user.name' },
    { header: 'Rating', accessorKey: 'rating', cell: ({ row }) => <StarRating rating={row.original.rating} /> },
    { header: 'Comment', accessorFn: (row) => row.comment?.slice(0, 50) },
    {
      header: 'Status',
      accessorKey: 'isApproved',
      cell: ({ row }) => (
        <Badge variant={row.original.isApproved ? 'success' : 'warning'}>
          {row.original.isApproved ? 'Approved' : 'Pending'}
        </Badge>
      ),
    },
    { header: 'Date', accessorFn: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          {!row.original.isApproved && (
            <Button variant="outline" size="sm" onClick={() => moderateReview.mutate({ id: row.original.id, isApproved: true })}>
              Approve
            </Button>
          )}
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => moderateReview.mutate({ id: row.original.id, isApproved: false })}>
            Reject
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reviews</h1>
      <DataTable columns={columns} data={reviews} isLoading={isLoading} />
    </div>
  );
}
