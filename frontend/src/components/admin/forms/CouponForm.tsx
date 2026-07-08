'use client';

import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';

interface CouponFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coupon?: any;
}

export function CouponForm({ open, onOpenChange, coupon }: CouponFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!coupon;

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (coupon) reset(coupon);
    else reset({ code: '', value: '', minPurchase: 0, usageLimit: '', expiresAt: '', status: true });
  }, [coupon, reset]);

  const mutation = useMutation({
    mutationFn: (data: any) =>
      isEdit
        ? clientApi.put(`coupons/${coupon.id}`, { json: data }).json()
        : clientApi.post('coupons', { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(isEdit ? 'Coupon updated' : 'Coupon created');
      onOpenChange(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Coupon' : 'Add Coupon'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
          <Input label="Code" {...register('code', { required: true })} error={errors.code ? 'Required' : ''} />
          <Input label="Value (amount or %)" type="number" step="0.01" {...register('value', { required: true })} error={errors.value ? 'Required' : ''} />
          <Input label="Min Purchase" type="number" step="0.01" {...register('minPurchase')} />
          <Input label="Usage Limit" type="number" {...register('usageLimit')} />
          <Input label="Expires At" type="date" {...register('expiresAt')} />
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
