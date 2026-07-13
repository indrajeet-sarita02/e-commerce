'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRegister } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useTranslation } from '@/hooks/use-translation';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterInput = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { t } = useTranslation();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterInput) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>{t.auth.createAccount}</CardTitle>
          <CardDescription>{t.auth.createYourAccount}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label={t.auth.name}
              {...register('name')}
              error={errors.name?.message}
            />
            <Input
              label={t.auth.email}
              type="email"
              {...register('email')}
              error={errors.email?.message}
            />
            <Input
              label={t.auth.phone || 'Phone (optional)'}
              type="tel"
              {...register('phone')}
              error={errors.phone?.message}
            />
            <Input
              label={t.auth.password}
              type="password"
              {...register('password')}
              error={errors.password?.message}
            />
            <Button type="submit" className="w-full" loading={registerMutation.isPending}>
              {t.auth.createAccount}
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            {t.auth.alreadyHaveAccount}{' '}
            <Link href="/login" className="text-primary-600 hover:underline">
              {t.auth.signIn}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
