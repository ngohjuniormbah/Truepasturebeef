'use client';

import { StoreProvider } from '../context/StoreContext';
import type { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}
