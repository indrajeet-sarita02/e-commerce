import { useMutation } from '@tanstack/react-query';
import { signIn, signOut, useSession, getSession } from 'next-auth/react';
import { clientApi } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const { data: session, status } = useSession();
  return {
    user: session?.user,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    isAdmin: session?.user?.role === 'admin' || session?.user?.role === 'super_admin',
  };
}

export function useLogin() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const result = await signIn('credentials', { ...data, redirect: false });
      if (result?.error) throw new Error('Invalid credentials');
      return result;
    },
    onSuccess: async () => {
      toast.success('Logged in successfully');
      const session = await getSession();
      const role = session?.user?.role;
      if (role === 'admin' || role === 'super_admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/');
      }
      router.refresh();
    },
    onError: () => toast.error('Invalid email or password'),
  });
}

export function useRegister() {
  const router = useRouter();
  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string; phone?: string }) =>
      clientApi.post('auth/register', { json: data }).json(),
    onSuccess: () => {
      toast.success('Account created! Please log in.');
      router.push('/login');
    },
    onError: (err: any) => toast.error(err.message || 'Registration failed'),
  });
}

export function useLogout() {
  const router = useRouter();
  return useMutation({
    mutationFn: async () => {
      try { await clientApi.post('auth/logout').json(); } catch {}
      await signOut({ redirect: false });
    },
    onSuccess: () => {
      router.push('/');
      toast.success('Logged out');
    },
  });
}

export function useProfile() {
  return useMutation({
    mutationFn: (data: any) => clientApi.patch('auth/me', { json: data }).json(),
    onSuccess: () => toast.success('Profile updated'),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { oldPassword: string; newPassword: string }) =>
      clientApi.post('auth/change-password', { json: data }).json(),
    onSuccess: () => toast.success('Password changed'),
    onError: () => toast.error('Failed to change password'),
  });
}
