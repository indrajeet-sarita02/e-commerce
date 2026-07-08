'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { PermissionForm } from '@/components/admin/forms/PermissionForm';

export default function AdminPermissionsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editPermission, setEditPermission] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-permissions'],
    queryFn: () => clientApi.get('permissions').json<any>(),
  });
  const permissions = data?.data || [];

  const deletePerm = useMutation({
    mutationFn: (id: number) => clientApi.delete(`permissions/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-permissions'] });
      toast.success('Permission deleted');
    },
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Slug', accessorKey: 'slug' },
    { header: 'Group', accessorKey: 'group' },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditPermission(row.original); setFormOpen(true); }}>Edit</Button>
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deletePerm.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Permissions</h1>
        <Button onClick={() => { setEditPermission(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> Add Permission</Button>
      </div>
      <DataTable columns={columns} data={permissions} isLoading={isLoading} />
      <PermissionForm open={formOpen} onOpenChange={setFormOpen} permission={editPermission} />
    </div>
  );
}
