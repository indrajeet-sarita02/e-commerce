'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'admin' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => clientApi.get('admin/users', { searchParams: { page: page + 1, limit: 10 } }).json<any>(),
  });
  const users = data?.data || [];
  const meta = data?.meta;

  const createUser = useMutation({
    mutationFn: () => clientApi.post('admin/users', { json: form }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User created');
      setFormOpen(false);
      setForm({ name: '', email: '', password: '', phone: '', role: 'admin' });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to create'),
  });

  const deleteUser = useMutation({
    mutationFn: (id: number) => clientApi.delete(`admin/users/${id}`).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User deleted');
    },
    onError: (err: any) => toast.error(err.message || 'Cannot delete user'),
  });

  const columns: ColumnDef<any>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Role', accessorKey: 'role' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'active' ? 'success' : row.original.status === 'suspended' ? 'destructive' : 'secondary'}>
          {row.original.status}
        </Badge>
      ),
    },
    { header: 'Joined', accessorFn: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-red-600" onClick={() => deleteUser.mutate(row.original.id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add User</Button>
      </div>
      <DataTable columns={columns} data={users} pageCount={meta?.totalPages || 1} pageIndex={page} onPageChange={setPage} isLoading={isLoading} />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add User</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); createUser.mutate(); }} className="space-y-4">
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm">
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="customer">Customer</option>
                <option value="delivery">Delivery</option>
              </select>
            </div>
            <Button type="submit" className="w-full" loading={createUser.isPending}>Create User</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
