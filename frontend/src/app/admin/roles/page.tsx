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
import { RoleForm } from '@/components/admin/forms/RoleForm';

export default function AdminRolesPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editRole, setEditRole] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: () => clientApi.get('roles').json<any>(),
  });
  const roles = data?.data || [];

  const deleteRole = useMutation({
    mutationFn: (id: number) => clientApi.delete(`roles/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      toast.success('Role deleted');
    },
    onError: (err: any) => toast.error(err.message || 'Cannot delete system role'),
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Slug', accessorKey: 'slug' },
    {
      header: 'System',
      accessorKey: 'isSystem',
      cell: ({ row }) => row.original.isSystem ? <Badge>System</Badge> : null,
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditRole(row.original); setFormOpen(true); }}>Edit</Button>
          {!row.original.isSystem && (
            <Button variant="outline" size="sm" className="text-red-600" onClick={() => deleteRole.mutate(row.original.id)}>Delete</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Roles</h1>
        <Button onClick={() => { setEditRole(null); setFormOpen(true); }}><Plus className="h-4 w-4 mr-1" /> Add Role</Button>
      </div>
      <DataTable columns={columns} data={roles} isLoading={isLoading} />
      <RoleForm open={formOpen} onOpenChange={setFormOpen} role={editRole} />
    </div>
  );
}
