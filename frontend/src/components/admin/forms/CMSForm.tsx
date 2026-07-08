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

interface CMSFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  page?: any;
}

export function CMSForm({ open, onOpenChange, page }: CMSFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!page;

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (page) reset(page);
    else reset({ title: '', slug: '', content: '', status: true });
  }, [page, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`cms/${page.id}`, { json: data }).json()
        : clientApi.post('cms', { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms'] });
      toast.success(isEdit ? 'Page updated' : 'Page created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Page' : 'New Page'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Title" {...register('title', { required: true })} error={errors.title ? 'Required' : ''} />
          <Input label="Slug" {...register('slug', { required: true })} error={errors.slug ? 'Required' : ''} />
          <Textarea label="Content (HTML)" {...register('content')} className="min-h-[200px]" />
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
