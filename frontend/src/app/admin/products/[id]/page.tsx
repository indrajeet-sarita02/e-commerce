'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { ImageUpload } from '@/components/shared/ImageUpload';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function AdminProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params.id as string;
  const isNew = id === 'new';

  const { data: productData, isLoading } = useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => clientApi.get(`products/id/${id}`).json<any>(),
    enabled: !isNew,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories-all'],
    queryFn: () => clientApi.get('categories').json<any>(),
  });

  const { data: brandsData } = useQuery({
    queryKey: ['brands-all'],
    queryFn: () => clientApi.get('brands').json<any>(),
  });

  const product = productData?.data;
  const categories = categoriesData?.data || [];
  const brands = brandsData?.data || [];

  const [images, setImages] = useState<string[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [status, setStatus] = useState('draft');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (product) {
      reset(product);
      setCategoryId(String(product.categoryId || ''));
      setBrandId(String(product.brandId || ''));
      setStatus(product.status || 'draft');
      setImages(product.images?.map((i: any) => i.url) || []);
    }
  }, [product, reset]);

  const saveProduct = useMutation({
    mutationFn: (data: any) =>
      isNew
        ? clientApi.post('products', { json: data }).json()
        : clientApi.put(`products/${id}`, { json: data }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(isNew ? 'Product created' : 'Product updated');
      router.push('/admin/products');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  const onSubmit = (data: any) => {
    saveProduct.mutate({
      ...data,
      price: Number(data.price),
      discount: Number(data.discount || 0),
      stock: Number(data.stock || 0),
      categoryId: categoryId ? Number(categoryId) : undefined,
      brandId: brandId ? Number(brandId) : undefined,
      status,
    });
  };

  if (!isNew && isLoading) return <PageLoader />;

  return (
    <div className="max-w-3xl">
      <Breadcrumb items={[
        { label: 'Admin', href: '/admin/dashboard' },
        { label: 'Products', href: '/admin/products' },
        { label: isNew ? 'New Product' : 'Edit Product' },
      ]} />

      <h1 className="text-2xl font-bold mb-6">{isNew ? 'Add Product' : 'Edit Product'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Product Name" {...register('name', { required: true })} error={errors.name ? 'Required' : ''} />
              <Input label="SKU" {...register('sku', { required: true })} error={errors.sku ? 'Required' : ''} />
            </div>
            <Textarea label="Short Description" {...register('shortDesc')} />
            <Textarea label="Description" {...register('description')} className="min-h-[150px]" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Pricing & Inventory</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <Input label="Price" type="number" step="0.01" {...register('price', { required: true })} error={errors.price ? 'Required' : ''} />
              <Input label="Discount %" type="number" {...register('discount')} />
              <Input label="Stock" type="number" {...register('stock')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Tax Rate %" type="number" step="0.01" {...register('taxRate')} />
              <Input label="Weight" type="number" step="0.01" {...register('weight')} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Organization</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((cat: any) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Brand</label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                  <SelectContent>
                    {brands.map((brand: any) => (
                      <SelectItem key={brand.id} value={String(brand.id)}>{brand.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('isFeatured')} className="rounded" />
              Featured Product
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Images</CardTitle></CardHeader>
          <CardContent>
            <ImageUpload images={images} onChange={setImages} />
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" loading={saveProduct.isPending}>
            {isNew ? 'Create Product' : 'Update Product'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push('/admin/products')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
