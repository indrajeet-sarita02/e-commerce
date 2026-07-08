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

interface PermissionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permission?: any;
}

export function PermissionForm({ open, onOpenChange, permission }: PermissionFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!permission;

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (permission) reset(permission);
    else reset({ name: '', slug: '', group: '', description: '' });
  }, [permission, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`permissions/${permission.id}`, { json: data }).json()
        : clientApi.post('permissions', { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-permissions'] });
      toast.success(isEdit ? 'Permission updated' : 'Permission created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Permission' : 'Add Permission'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Name" {...register('name', { required: true })} error={errors.name ? 'Required' : ''} />
          <Input label="Slug" {...register('slug', { required: true })} error={errors.slug ? 'Required' : ''} />
          <Input label="Group" {...register('group', { required: true })} error={errors.group ? 'Required' : ''} />
          <Textarea label="Description" {...register('description')} />
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
