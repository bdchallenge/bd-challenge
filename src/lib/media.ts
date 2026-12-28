import { STORAGE_BUCKET, supabase } from './supabase';
import type { Product } from './types';

/** null = mostra il segnaposto senza inviare alcuna richiesta di rete. */
export function resolveProductImage(
  product: Pick<Product, 'image_url' | 'image_fallback'>
): string | null {
  const url = product.image_url?.trim();
  if (product.image_fallback || !url) return null;
  if (/^https?:\/\//i.test(url)) return url;

  // I percorsi che iniziano con "/" sono file serviti dall'app (public/catalog).
  if (url.startsWith('/')) return url;

  const path = url.replace(new RegExp(`^${STORAGE_BUCKET}/`), '');
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
