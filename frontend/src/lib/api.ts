import ky from 'ky';
import { getSession } from 'next-auth/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://fast-commerce-nine.vercel.app/api/v1';

function camelize(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function camelizeKeys<T>(obj: unknown): T {
  if (Array.isArray(obj)) return obj.map(camelizeKeys) as T;
  if (obj && typeof obj === 'object' && obj !== null) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      result[camelize(key)] = camelizeKeys(value);
    }
    return result as T;
  }
  return obj as T;
}

function normalizeResponse(body: unknown): unknown {
  if (!body || typeof body !== 'object') return body;
  if ('success' in (body as Record<string, unknown>)) return body;

  // List format: {items: [...], page, total_pages, ...}
  if ('items' in (body as Record<string, unknown>)) {
    const b = body as Record<string, unknown>;
    const items = b.items;
    return {
      success: true,
      data: camelizeKeys(items),
      meta: {
        page: (b.page as number) || 1,
        totalPages: (b.total_pages as number) || 1,
        total: (b.total as number) || 0,
        limit: (b.page_size as number) || (Array.isArray(items) ? items.length : 0),
      },
    };
  }

  // Single object: wrap as {success, data}
  return { success: true, data: camelizeKeys(body) };
}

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
    afterResponse: [normalizeResponseMiddleware],
  },
});

async function normalizeResponseMiddleware(_request: Request, _options: any, response: Response) {
  if (!response.ok) return response;
  const ct = response.headers.get('content-type');
  if (!ct?.includes('application/json')) return response;
  const body = await response.clone().json();
  const normalized = normalizeResponse(body);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(JSON.stringify(normalized), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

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
    hooks: {
      afterResponse: [normalizeResponseMiddleware],
    },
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
