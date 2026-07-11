'use client';

import Link from 'next/link';
import { Heart, Eye } from 'lucide-react';
import type { Product } from '@/types/product';
import { formatCurrency, formatDiscount, getImageUrl } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const discountedPrice = formatDiscount(Number(product.price), Number(product.discount));
  const primaryImage = product.images?.find((i) => i.isPrimary) || product.images?.[0] || (product as any).primaryImage;
  const hasDiscount = Number(product.discount) > 0;

  return (
    <div className="single-product-wrap group">
      <div className="product-image relative overflow-hidden bg-gray-100">
        <Link href={`/product/${product.slug}`}>
          {primaryImage ? (
            <img
              src={getImageUrl(primaryImage.url)}
              alt={product.name}
              className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="aspect-square flex items-center justify-center text-gray-400">
              <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </Link>
        {hasDiscount && (
          <span className="sticker bg-red-500 text-white text-xs font-semibold px-2 py-1">
            -{Number(product.discount)}%
          </span>
        )}
        {!hasDiscount && product.isFeatured && (
          <span className="sticker bg-yellow-400 text-gray-900 text-xs font-semibold px-2 py-1">
            New
          </span>
        )}
        <div className="add-actions">
          <ul className="add-actions-link flex items-center justify-center gap-0.5">
            <li className="add-cart active">
              <button className="flex items-center gap-1 text-xs font-semibold px-3 py-2">
                Add to cart
              </button>
            </li>
            <li>
              <button className="p-2 border border-gray-200 hover:bg-yellow-400 hover:border-yellow-400 transition-colors">
                <Heart className="h-4 w-4" />
              </button>
            </li>
            <li>
              <button className="p-2 border border-gray-200 hover:bg-yellow-400 hover:border-yellow-400 transition-colors">
                <Eye className="h-4 w-4" />
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="product_desc p-4 bg-white">
        <div className="product_desc_info">
          <div className="product-review mb-1">
            {(product.brand || (product as any).brandName) && (
              <h5 className="manufacturer text-xs text-gray-500 mb-1">
                <span className="hover:text-yellow-500">
                  {(product as any).brandName || product.brand?.name}
                </span>
              </h5>
            )}
            <div className="rating-box">
              <ul className="rating flex items-center gap-0.5 text-yellow-400 text-xs">
                {[1, 2, 3, 4, 5].map((star) => (
                  <li key={star}>
                    <i className={`fa${star <= 3 ? '' : 'r'} fa-star`}>★</i>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <h4 className="mb-1">
            <Link
              href={`/product/${product.slug}`}
              className="product_name text-sm font-normal text-gray-900 hover:text-yellow-500 transition-colors line-clamp-2 min-h-[2.5em]"
            >
              {product.name}
            </Link>
          </h4>
          <div className="price-box flex items-center gap-2">
            <span className="new-price text-base font-bold text-gray-900">
              {formatCurrency(discountedPrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="old-price text-sm text-gray-400 line-through">
                  {formatCurrency(Number(product.price))}
                </span>
                <span className="discount-percentage text-xs text-red-500">
                  -{Number(product.discount)}%
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
