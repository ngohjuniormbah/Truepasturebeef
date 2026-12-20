import type { Product } from '../types/store';

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

export function formatUnitPrice(product: Product): string {
  return product.priceCents > 0
    ? `${formatCurrency(product.priceCents)} per ${product.weightLabel}`
    : 'Price on request';
}
