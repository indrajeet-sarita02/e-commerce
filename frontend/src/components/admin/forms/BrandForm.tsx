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

interface BrandFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brand?: any;
}

export function BrandForm({ open, onOpenChange, brand }: BrandFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!brand;

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (brand) reset(brand);
    else reset({ name: '', description: '', status: true });
  }, [brand, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`brands/${brand.id}`, { json: data }).json()
        : clientApi.post('brands', { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      toast.success(isEdit ? 'Brand updated' : 'Brand created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Brand' : 'Add Brand'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Name" {...register('name', { required: true })} error={errors.name ? 'Required' : ''} />
          <Textarea label="Description" {...register('description')} />
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
