import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import type { Product, Category, Brand } from '@/types/product';
import type { ApiResponse } from '@/types/api';

interface ProductFilters {
  search?: string;
  category_id?: number | string;
  brand_id?: number | string;
  min_price?: number;
  max_price?: number;
  rating?: number;
  in_stock?: boolean;
  is_featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () =>
      clientApi
        .get('products', { searchParams: filters as Record<string, string | number | boolean | undefined> })
        .json<ApiResponse<Product[]>>(),
  });
}

export function useProduct(slugOrId: string | number) {
  return useQuery({
    queryKey: ['product', slugOrId],
    queryFn: () =>
      clientApi.get(`products/${slugOrId}`).json<ApiResponse<Product>>(),
    enabled: !!slugOrId,
  });
}

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: ['product-by-slug', slug],
    queryFn: async () => {
      const listRes = await clientApi
        .get('products', { searchParams: { limit: 100 } })
        .json<ApiResponse<Product[]>>();
      const found = listRes?.data?.find((p: any) => p.slug === slug);
      if (!found) throw new Error('Product not found');
      return clientApi.get(`products/${found.id}`).json<ApiResponse<Product>>();
    },
    enabled: !!slug,
  });
}

export function useRelatedProducts(_slug: string) {
  return useQuery({
    queryKey: ['products', 'related', _slug],
    queryFn: () =>
      clientApi
        .get('products', { searchParams: { limit: 10 } })
        .json<ApiResponse<Product[]>>(),
    enabled: false,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => clientApi.get('categories').json<ApiResponse<Category[]>>(),
    staleTime: 5 * 60_000,
  });
}

export function useCategory(slugOrId: string | number) {
  return useQuery({
    queryKey: ['category', slugOrId],
    queryFn: () =>
      clientApi.get(`categories/${slugOrId}`).json<ApiResponse<Category>>(),
    enabled: !!slugOrId,
  });
}

export function useCategoryBySlug(slug: string) {
  return useQuery({
    queryKey: ['category-by-slug', slug],
    queryFn: async () => {
      const listRes = await clientApi
        .get('categories', { searchParams: { limit: 100 } })
        .json<ApiResponse<Category[]>>();
      const found = listRes?.data?.find((c: any) => c.slug === slug);
      if (!found) throw new Error('Category not found');
      return clientApi.get(`categories/${found.id}`).json<ApiResponse<Category>>();
    },
    enabled: !!slug,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    queryFn: () => clientApi.get('brands').json<ApiResponse<Brand[]>>(),
    staleTime: 5 * 60_000,
  });
}

export function useSearch(query: string, filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ['search', query, filters],
    queryFn: () =>
      clientApi
        .get('search', { searchParams: { q: query, ...filters } as any })
        .json<ApiResponse<Product[]>>(),
    enabled: query.length > 1,
  });
}

export function useSearchSuggestions(query: string) {
  return useQuery({
    queryKey: ['search-suggestions', query],
    queryFn: () =>
      clientApi
        .get('search/suggestions', { searchParams: { q: query } })
        .json<ApiResponse<string[]>>(),
    enabled: query.length > 1,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => clientApi.post('products', { json: data }).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      clientApi.put(`products/${id}`, { json: data }).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => clientApi.delete(`products/${id}`).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
}
