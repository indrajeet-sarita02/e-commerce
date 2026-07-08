'use client';

import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

interface BannerFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner?: any;
}

export function BannerForm({ open, onOpenChange, banner }: BannerFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!banner;
  const [type, setType] = useState('homepage');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (banner) { reset(banner); setType(banner.type || 'homepage'); }
    else reset({ title: '', subtitle: '', linkUrl: '', sortOrder: 0, status: true });
  }, [banner, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`banners/${banner.id}`, { json: { ...data, type } }).json()
        : clientApi.post('banners', { json: { ...data, type } }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-banners'] });
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      toast.success(isEdit ? 'Banner updated' : 'Banner created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Banner' : 'Add Banner'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Title" {...register('title', { required: true })} error={errors.title ? 'Required' : ''} />
          <Input label="Subtitle" {...register('subtitle')} />
          <Input label="Link URL" {...register('linkUrl')} />
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Type</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="homepage">Homepage</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="offer">Offer</SelectItem>
                <SelectItem value="popup">Popup</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input label="Sort Order" type="number" {...register('sortOrder')} />
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
