'use client';

import { useCategories, useBrands } from '@/hooks/use-products';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface FilterSidebarProps {
  filters: Record<string, any>;
  onFilterChange: (key: string, value: any) => void;
  onClear: () => void;
}

export function FilterSidebar({ filters, onFilterChange, onClear }: FilterSidebarProps) {
  const { data: categoriesData } = useCategories();
  const { data: brandsData } = useBrands();
  const categories = categoriesData?.data || [];
  const brands = brandsData?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onClear}>
          <X className="h-4 w-4 mr-1" /> Clear
        </Button>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-3">Categories</h4>
        <div className="space-y-2">
          {categories.map((cat: any) => (
            <label key={cat.id} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={filters.category_id === cat.id}
                onChange={() => onFilterChange('category_id', filters.category_id === cat.id ? undefined : cat.id)}
                className="rounded"
              />
              {cat.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-3">Brands</h4>
        <div className="space-y-2">
          {brands.map((brand: any) => (
            <label key={brand.id} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={filters.brand_id === brand.id}
                onChange={() => onFilterChange('brand_id', filters.brand_id === brand.id ? undefined : brand.id)}
                className="rounded"
              />
              {brand.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-3">Price Range</h4>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.min_price || ''}
            onChange={(e) => onFilterChange('min_price', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full border rounded px-2 py-1 text-sm"
          />
          <span className="text-gray-400 self-center">-</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.max_price || ''}
            onChange={(e) => onFilterChange('max_price', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full border rounded px-2 py-1 text-sm"
          />
        </div>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-3">Rating</h4>
        {[4, 3, 2, 1].map((rating) => (
          <label key={rating} className="flex items-center gap-2 text-sm cursor-pointer py-1">
            <input
              type="radio"
              name="rating"
              checked={filters.rating === rating}
              onChange={() => onFilterChange('rating', filters.rating === rating ? undefined : rating)}
            />
            {rating}+ Stars
          </label>
        ))}
      </div>
    </div>
  );
}
