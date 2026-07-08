'use client';

import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useEffect } from 'react';

interface RoleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: any;
}

export function RoleForm({ open, onOpenChange, role }: RoleFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!role;

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (role) reset(role);
    else reset({ name: '', slug: '', description: '' });
  }, [role, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`roles/${role.id}`, { json: data }).json()
        : clientApi.post('roles', { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] });
      toast.success(isEdit ? 'Role updated' : 'Role created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Role' : 'Add Role'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Name" {...register('name', { required: true })} error={errors.name ? 'Required' : ''} />
          <Input label="Slug" {...register('slug', { required: true })} error={errors.slug ? 'Required' : ''} />
          <Textarea label="Description" {...register('description')} />
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
