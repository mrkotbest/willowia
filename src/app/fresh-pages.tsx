'use client';

import { useAddressUpkeep } from './address-parameters.ts';
import { useFreshPages } from './use-fresh-pages.ts';

// Keeps the pages around it as fresh as the server's, and their address as it was changed here. It shows nothing.
export function FreshPages(): undefined {
  useAddressUpkeep();
  useFreshPages();
}
