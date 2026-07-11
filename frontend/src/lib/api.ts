import ky from 'ky';
import { getSession } from 'next-auth/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://fast-commerce-nine.vercel.app/api/v1';

export const clientApi = ky.create({
  prefixUrl: API_BASE,
  credentials: 'include',
  timeout: 10000,
  hooks: {
    beforeRequest: [
      async (request) => {
        const session = await getSession();
        if (session?.accessToken) {
          request.headers.set('Authorization', `Bearer ${session.accessToken}`);
        }
      },
    ],
  },
});

export async function serverApi() {
  const { getServerSession } = await import('next-auth');
  const { authOptions } = await import('./auth');
  const session = await getServerSession(authOptions);
  return ky.create({
    prefixUrl: API_BASE,
    headers: {
      ...(session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {}),
      'Content-Type': 'application/json',
    },
    timeout: 10000,
  });
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>
  ) {
    super(message);
  }
}

export async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.message || 'Something went wrong', body.errors);
  }
  return response.json();
}
