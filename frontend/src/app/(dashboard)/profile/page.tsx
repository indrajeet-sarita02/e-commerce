'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSession } from 'next-auth/react';
import { useProfile, useChangePassword } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Breadcrumb } from '@/components/shared/Breadcrumb';

const profileSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  oldPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export default function ProfilePage() {
  const { data: session } = useSession();
  const updateProfile = useProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: session?.user?.name || '',
      email: session?.user?.email || '',
      phone: '',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
  });

  if (!session) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Profile' }]} />
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={profileForm.handleSubmit((data) => updateProfile.mutate(data))} className="space-y-4">
              <Input label="Full Name" {...profileForm.register('name')} />
              <Input label="Email" type="email" {...profileForm.register('email')} />
              <Input label="Phone" {...profileForm.register('phone')} />
              <Button type="submit" loading={updateProfile.isPending}>Save Changes</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={passwordForm.handleSubmit((data: any) => changePassword.mutate(data))} className="space-y-4">
              <Input label="Current Password" type="password" {...passwordForm.register('oldPassword')} />
              <Input label="New Password" type="password" {...passwordForm.register('newPassword')} />
              <Button type="submit" loading={changePassword.isPending}>Change Password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
