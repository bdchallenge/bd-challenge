import { useState } from 'react';
import { resolveProductImage } from '../lib/media';
import { categoryIcon } from '../lib/theme';
import type { Product } from '../lib/types';

interface ProductImageProps {
  product: Product;
  categoryName?: string;
  /** Testo alternativo, da sostituire quando il nome svelerebbe la risposta. */
  alt?: string;
}

export function ProductImage({ product, categoryName, alt = product.name }: ProductImageProps) {
  const src = resolveProductImage(product);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) {
    const Icon = categoryIcon(categoryName);
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center rounded-2xl bg-brand-light text-brand"
      >
        <Icon className="h-1/2 max-h-16 w-1/2" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-contain"
      onError={() => setFailedSrc(src)}
    />
  );
}
