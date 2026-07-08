import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import type { ApiResponse } from '@/types/api';

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  type: string;
  sortOrder: number;
}

export function useBanners(type?: string) {
  return useQuery({
    queryKey: ['banners', type],
    queryFn: () =>
      clientApi
        .get('banners', { searchParams: type ? { type } as any : {} })
        .json<ApiResponse<Banner[]>>(),
    staleTime: 5 * 60_000,
  });
}
