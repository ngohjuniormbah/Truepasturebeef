'use client';

import { useState } from 'react';
import { useStore } from '../../../context/StoreContext';
import { formatCurrency } from '../../../lib/format';
import type { Product } from '../../../types/store';

export function ProductActions({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);
  const available = product.inStock && product.stock > 0;

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <label className="sr-only" htmlFor="product-quantity">Quantity</label>
      <input
        id="product-quantity"
        type="number"
        min={1}
        max={Math.min(25, product.stock || 25)}
        value={quantity}
        onChange={(event) => setQuantity(Math.min(25, Math.max(1, Number(event.target.value) || 1)))}
        className="w-20 rounded border border-[#D4D4D8] px-3 py-2"
      />
      <button
        type="button"
        disabled={!available}
        onClick={() => addToCart(product, quantity)}
        className="rounded-full bg-[#D4381E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B82E17] disabled:cursor-not-allowed disabled:bg-[#A1A1AA]"
      >
        {available ? `Add to Bag · ${formatCurrency(product.priceCents)}` : 'Out of Stock'}
      </button>
    </div>
  );
}
