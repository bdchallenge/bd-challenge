import { STORAGE_BUCKET, supabase } from './supabase';

export function resolveProductImage(
  imageUrl: string | null,
  imageFallback: boolean
): string | null {
  if (imageFallback) return null;
  if (!imageUrl) return null;

  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }

  const cleanPath = imageUrl.replace(/^\/+/, '');
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(cleanPath);
  return data.publicUrl || null;
}

export function normalizeHints(hints: unknown): string[] {
  if (Array.isArray(hints)) {
    return hints.map((h) => String(h));
  }
  if (hints && typeof hints === 'object' && 'items' in hints) {
    const items = (hints as { items?: unknown }).items;
    if (Array.isArray(items)) return items.map((h) => String(h));
  }
  if (typeof hints === 'string' && hints.trim()) {
    try {
      const parsed = JSON.parse(hints);
      return normalizeHints(parsed);
    } catch {
      return [hints];
    }
  }
  return [];
}
