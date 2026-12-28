import { useMemo, useState } from 'react';
import { LayoutGrid, PackageSearch, Search } from 'lucide-react';
import { categoryIcon } from '../lib/theme';
import type { AppData } from '../lib/types';
import { ProductImage } from './ProductImage';

export function Catalog({ data }: { data: AppData }) {
  const [categoryId, setCategoryId] = useState('all');
  const [search, setSearch] = useState('');

  const categoryNames = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c.name])),
    [data.categories]
  );
  const filters = useMemo(() => {
    const used = new Set(data.products.map((p) => p.category_id));
    return [
      { id: 'all', name: 'Tutti', icon: LayoutGrid },
      ...data.categories
        .filter((c) => used.has(c.id))
        .map((c) => ({ id: c.id, name: c.name, icon: categoryIcon(c.name) }))
    ];
  }, [data]);

  const term = search.trim().toLowerCase();
  const visible = data.products.filter(
    (p) =>
      (categoryId === 'all' || p.category_id === categoryId) && p.name.toLowerCase().includes(term)
  );

  return (
    <section className="space-y-5">
      <h2 className="text-3xl font-bold">Catalogo</h2>

      <label className="panel flex items-center gap-3 !py-0 focus-within:ring-2 focus-within:ring-gold">
        <Search className="h-6 w-6 shrink-0 text-brand" aria-hidden />
        <input
          type="search"
          aria-label="Cerca prodotto"
          placeholder="Cerca prodotto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent py-4 text-base outline-none"
        />
      </label>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:flex-wrap" role="group" aria-label="Categorie">
        {filters.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={categoryId === id}
            onClick={() => setCategoryId(id)}
            className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium ${
              categoryId === id ? 'bg-brand text-white' : 'border border-line bg-white text-ink'
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden />
            {name}
          </button>
        ))}
      </div>

      <p className="text-gray-700" aria-live="polite">
        {visible.length === 1 ? '1 prodotto' : `${visible.length} prodotti`}
      </p>

      {visible.length === 0 && (
        <p className="panel flex items-center gap-3">
          <PackageSearch className="h-8 w-8 text-brand" aria-hidden />
          Nessun prodotto trovato. Prova con un altro nome o un'altra categoria.
        </p>
      )}

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((product) => {
          const categoryName = categoryNames.get(product.category_id ?? '');
          const Icon = categoryIcon(categoryName);
          return (
            <li key={product.id} className="panel !p-3">
              <div className="aspect-square p-2">
                <ProductImage product={product} categoryName={categoryName} />
              </div>
              <h3 className="mt-2 break-words font-semibold leading-snug">{product.name}</h3>
              <p className="mt-1 flex items-start gap-1.5 text-xs text-brand">
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {categoryName ?? 'Senza categoria'}
              </p>
              {product.description && (
                <p className="mt-2 line-clamp-3 text-sm text-gray-600">{product.description}</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
