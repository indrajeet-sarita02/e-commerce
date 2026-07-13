'use client';

import { useParams } from 'next/navigation';
import { useProductBySlug, useRelatedProducts } from '@/hooks/use-products';
import { useAddToCart } from '@/hooks/use-cart';
import { ProductCard } from '@/components/product/ProductCard';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageLoader } from '@/components/shared/Loader';
import { StarRating } from '@/components/review/StarRating';
import { ShoppingCart, Heart, Share2, Minus, Plus } from 'lucide-react';
import { formatCurrency, formatDiscount, getImageUrl } from '@/lib/utils';
import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/hooks/use-translation';

export default function ProductDetailPage() {
  const { t } = useTranslation();
  const params = useParams();
  const slug = params.slug as string;
  const { data: productData, isLoading } = useProductBySlug(slug);
  const { data: relatedData } = useRelatedProducts(slug);
  const addToCart = useAddToCart();

  const product = productData?.data;
  const relatedProducts = relatedData?.data || [];
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<number | undefined>();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) return <PageLoader />;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const discountedPrice = formatDiscount(Number(product.price), Number(product.discount));
  const images = product.images || [];
  const hasDiscount = Number(product.discount) > 0;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="bg-gray-100 py-3">
        <div className="container mx-auto px-4">
          <Breadcrumb items={[
            { label: t.cart.home, href: '/' },
            { label: 'Products', href: '/products' },
            { label: product.name },
          ]} />
        </div>
      </div>

      {/* Product Detail */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Images */}
          <div>
            <div className="bg-gray-100 border border-gray-200 mb-4">
              {images[selectedImage] ? (
                <a href={getImageUrl(images[selectedImage].url)} target="_blank" rel="noopener noreferrer">
                  <img
                    src={getImageUrl(images[selectedImage].url)}
                    alt={product.name}
                    className="w-full aspect-square object-cover"
                  />
                </a>
              ) : (
                <div className="aspect-square flex items-center justify-center text-gray-400">
                  No image available
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-20 border-2 overflow-hidden shrink-0 ${
                      idx === selectedImage ? 'border-yellow-400' : 'border-gray-200'
                    }`}
                  >
                    <img src={getImageUrl(img.url)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div className="product-details-view-content">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

            {product.brand && (
              <p className="text-sm text-gray-500 mb-3">
                Reference: <span className="text-gray-700">{product.sku}</span>
              </p>
            )}

            <div className="flex items-center gap-2 mb-4">
              <StarRating rating={4} />
              <span className="text-sm text-gray-500">({product._count?.reviews || 0} reviews)</span>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(discountedPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatCurrency(Number(product.price))}
                  </span>
                  <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5">
                    -{Number(product.discount)}%
                  </span>
                </>
              )}
            </div>

            {product.shortDesc && (
              <p className="text-gray-600 mb-6 leading-relaxed">{product.shortDesc}</p>
            )}

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-sm mb-2">Dimension</h3>
                <div className="flex gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={`px-4 py-2 border text-sm transition-colors ${
                        selectedVariant === v.id
                          ? 'border-yellow-400 bg-yellow-50 text-gray-900'
                          : 'border-gray-300 text-gray-600 hover:border-yellow-400'
                      }`}
                    >
                      {v.sku}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-3 hover:bg-gray-100 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="text"
                  value={quantity}
                  readOnly
                  className="w-14 text-center border-x border-gray-300 py-3 text-sm outline-none"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-3 hover:bg-gray-100 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => addToCart.mutate({
                  productId: product.id,
                  variantId: selectedVariant,
                  quantity,
                  product: {
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    price: product.price,
                    images: product.images,
                    inventory: product.inventory,
                  },
                })}
                disabled={addToCart.isPending}
                className="flex-1 bg-yellow-400 text-gray-900 font-semibold py-3 px-6 text-sm uppercase hover:bg-gray-900 hover:text-white transition-colors disabled:opacity-50"
              >
                <ShoppingCart className="inline h-4 w-4 mr-2" /> {t.product.addToCart}
              </button>
            </div>

            {/* Additional Info */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Heart className="h-4 w-4" />
                <button className="hover:text-yellow-500">Add to Wishlist</button>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Share2 className="h-4 w-4" />
                <span>Share:</span>
                {['facebook', 'twitter', 'google-plus', 'instagram'].map((s) => (
                  <a key={s} href="#" className="text-gray-500 hover:text-yellow-500 uppercase text-xs">{s}</a>
                ))}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="border-t border-gray-200 pt-4 grid grid-cols-3 gap-4">
              {[
                { title: 'Security', desc: 'Secure Shopping' },
                { title: 'Delivery', desc: 'Worldwide delivery' },
                { title: 'Return', desc: '30 days return' },
              ].map((item) => (
                <div key={item.title} className="text-center">
                  <p className="text-xs font-semibold text-gray-900 uppercase">{item.title}</p>
                  <p className="text-[10px] text-gray-500">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="text-sm text-gray-500 mt-4 space-y-1">
              <p>SKU: <span className="text-gray-700">{product.sku}</span></p>
              {product.category && (
                <p>{t.product.category}: <Link href={`/categories/${product.category.slug}`} className="text-yellow-500 hover:underline">{product.category.name}</Link></p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Reviews */}
      <div className="bg-gray-50 py-10">
        <div className="container mx-auto px-4">
          <div className="bg-white border border-gray-200">
            <div className="border-b border-gray-200">
              <ul className="flex">
                {[t.product.description, t.product.reviews].map((tab) => (
                  <li key={tab}>
                    <button className={`px-8 py-4 text-sm font-semibold uppercase transition-colors ${
                      tab === t.product.description ? 'text-yellow-500 border-b-2 border-yellow-500' : 'text-gray-600 hover:text-yellow-500'
                    }`}>
                      {tab}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-8">
              <div className="text-gray-600 leading-relaxed">
                {product.description || 'No description available.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="container mx-auto px-4 py-10">
          <h2 className="text-xl font-bold text-gray-900 mb-6">{t.product.relatedProducts}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
