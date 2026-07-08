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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';

interface BlogFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post?: any;
}

export function BlogForm({ open, onOpenChange, post }: BlogFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!post;
  const [status, setStatus] = useState('draft');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (post) { reset(post); setStatus(post.status || 'draft'); }
    else reset({ title: '', content: '', excerpt: '' });
  }, [post, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`blog/${post.id}`, { json: { ...data, status } }).json()
        : clientApi.post('blog', { json: { ...data, status } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
      queryClient.invalidateQueries({ queryKey: ['blog'] });
      toast.success(isEdit ? 'Post updated' : 'Post created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Post' : 'New Post'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Title" {...register('title', { required: true })} error={errors.title ? 'Required' : ''} />
          <Textarea label="Excerpt" {...register('excerpt')} />
          <Textarea label="Content (HTML)" {...register('content')} className="min-h-[200px]" />
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Status</label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
