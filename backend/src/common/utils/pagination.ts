import { PaginationMeta, PaginationParams } from '../types';

function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

export function getPaginationParams(query: Record<string, unknown>): PaginationParams {
  const page = Math.max(1, parseInt(query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit as string) || 20));
  let sort = (query.sort as string) || 'createdAt';
  let order = (query.order as 'asc' | 'desc') || 'desc';

  if (sort && !query.order) {
    const lastUnderscore = sort.lastIndexOf('_');
    if (lastUnderscore !== -1) {
      const possibleOrder = sort.slice(lastUnderscore + 1);
      if (possibleOrder === 'asc' || possibleOrder === 'desc') {
        order = possibleOrder;
        sort = sort.slice(0, lastUnderscore);
      }
    }
  }

  sort = toCamelCase(sort);

  return { page, limit, sort, order };
}

export function getPaginationMeta(total: number, params: PaginationParams): PaginationMeta {
  return {
    page: params.page,
    limit: params.limit,
    total,
    totalPages: Math.ceil(total / params.limit),
  };
}

export function getPrismaQuery(params: PaginationParams) {
  return {
    skip: (params.page - 1) * params.limit,
    take: params.limit,
    orderBy: { [params.sort || 'createdAt']: params.order || 'desc' },
  };
}
