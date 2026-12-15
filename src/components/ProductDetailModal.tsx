'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../lib/format';
import { Product } from '../types/store';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) return null;

  const available = product.inStock && product.stock > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white text-[#0A0A0A] w-full max-w-4xl rounded-[4px] border border-[#E5E5E5] overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Studio Photography */}
        <div className="relative bg-[#F7F7F7] aspect-[4/3] md:aspect-auto md:h-full">
          {!imgFailed && product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={`${product.name} — ${product.cutType}`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center p-8 bg-[#F4F4F5] text-center">
              <span className="text-xs uppercase tracking-wider text-[#52525B] mb-2">
                {product.category}
              </span>
              <span className="font-display text-2xl font-bold">{product.cutType}</span>
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <span className="text-xs font-medium text-[#52525B]">
                {product.category} &middot; {product.ranchOrigin}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
              >
                Close
              </button>
            </div>

            <h2
              id="pdp-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0A0A0A] mb-2"
            >
              {product.name}
            </h2>

            <div className="flex items-baseline gap-4 mb-5">
              <span className="text-2xl font-bold text-[#0A0A0A] tabular-nums">
                {formatCurrency(product.priceCents)}
              </span>
              <span className="text-sm text-[#52525B]">
                {product.weightLabel} &middot;{' '}
                {product.agingDays > 0
                  ? `${product.agingDays}-day dry-aged`
                  : product.category === 'Pasture Chicken'
                    ? 'Air-chilled fresh'
                    : 'Freshly packed'}
              </span>
            </div>

            <p className="text-sm text-[#3F3F46] leading-relaxed mb-5">
              {product.description}
            </p>

            <div className="border-t border-[#E5E5E5] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0A0A0A] mb-1.5">
                Butcher Preparation Guide
              </p>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {product.cookingGuide}
              </p>
            </div>
          </div>

          <div className="border-t border-[#E5E5E5] pt-5 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-[#52525B]">
              <span>
                Availability:{' '}
                <strong className={available ? 'text-[#0A0A0A]' : 'text-[#D4381E]'}>
                  {available ? `In Stock (${product.stock} ready)` : 'Currently Sold Out'}
                </strong>
              </span>
              <span>Ships cold Mon–Wed</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-[#F4F4F5] rounded-full">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-semibold bg-transparent text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
                >
                  −
                </button>
                <span className="px-3 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  className="px-3.5 py-2.5 text-sm font-semibold bg-transparent text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!available}
                onClick={() => {
                  addToCart(product, quantity);
                  onClose();
                }}
                className={`flex-1 py-3 px-5 text-sm font-semibold rounded-full whitespace-nowrap ${
                  available
                    ? 'bg-[#D4381E] text-white hover:bg-[#B82E17]'
                    : 'bg-[#E5E5E5] text-[#71717A] cursor-not-allowed'
                }`}
              >
                {available
                  ? `Add to Bag — ${formatCurrency(product.priceCents * quantity)}`
                  : 'Sold Out'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
