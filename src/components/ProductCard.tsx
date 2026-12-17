'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../lib/format';
import { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const { addToCart } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const available = product.inStock && product.stock > 0;

  return (
    <article className="group flex flex-col bg-white border border-[#E5E5E5] rounded-[4px] overflow-hidden transition-transform duration-150 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative w-full text-left bg-[#F7F7F7] aspect-[4/3] overflow-hidden rounded-none p-0 block"
      >
        {!imgFailed && product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={`${product.name} — ${product.cutType} from ${product.ranchOrigin}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#F4F4F5] text-center">
            <span className="text-xs font-medium uppercase tracking-wider text-[#52525B] mb-1">
              {product.category}
            </span>
            <span className="font-display text-lg font-bold text-[#0A0A0A]">
              {product.cutType}
            </span>
          </div>
        )}
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-base font-semibold text-[#0A0A0A] leading-snug">
              <button
                type="button"
                onClick={() => onSelect(product)}
                className="text-left p-0 bg-transparent text-[#0A0A0A] hover:text-[#D4381E] rounded-none font-semibold"
              >
                {product.name}
              </button>
            </h3>
            {!available && (
              <span className="text-xs font-semibold text-[#D4381E] shrink-0">
                Sold Out
              </span>
            )}
          </div>

          <p className="text-xs text-[#52525B] leading-relaxed line-clamp-2">
            {product.weightLabel} &middot; {product.shortDescription}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F0F0F0] flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-[#0A0A0A] tabular-nums">
            {formatCurrency(product.priceCents)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/shop/${product.slug}` as Route}
              className="px-3.5 py-2 text-xs font-semibold bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full whitespace-nowrap shrink-0"
            >
              Details
            </Link>
            <button
              type="button"
              disabled={!available}
              onClick={() => addToCart(product, 1)}
              className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 ${
                available
                  ? 'bg-[#D4381E] text-white hover:bg-[#B82E17]'
                  : 'bg-[#E5E5E5] text-[#71717A] cursor-not-allowed'
              }`}
            >
              {available ? 'Add to Bag' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
