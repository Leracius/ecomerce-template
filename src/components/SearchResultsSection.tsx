import { useState } from 'react';
import { SearchX, X } from 'lucide-react';
import { Product, SearchCategoryFilter } from '../types/store';
import { CATEGORY_LABELS } from '../data/products';
import { ProductCard } from './ProductCard';

interface SearchResultsSectionProps {
  query: string;
  categoryFilter: SearchCategoryFilter;
  results: Product[];
  wishlistIds: Set<string>;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onClearSearch: () => void;
}

type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating';

export function SearchResultsSection({
  query,
  categoryFilter,
  results,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  onClearSearch,
}: SearchResultsSectionProps) {
  const [sortBy, setSortBy] = useState<SortOption>('relevance');

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  const categoryText =
    categoryFilter === 'all' ? 'Todas las categorías' : CATEGORY_LABELS[categoryFilter];

  return (
    <section
      id="search-results"
      aria-label="Resultados de búsqueda"
      className="py-8 sm:py-10 bg-[var(--bg-subtle)] border-b border-[var(--border-color)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[var(--border-color)]">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-main)]">
              Resultados de búsqueda
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 break-words">
              <span className="font-semibold text-[var(--text-main)] tabular-nums">
                {results.length}
              </span>{' '}
              {results.length === 1 ? 'producto encontrado' : 'productos encontrados'}
              {query.trim() ? ` para “${query.trim()}”` : ''} · {categoryText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <label htmlFor="search-sort" className="text-xs font-semibold text-[var(--text-muted)]">
              Ordenar:
            </label>
            <select
              id="search-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-initial min-h-[40px] bg-[var(--bg-card)] border border-[var(--border-color)] text-xs sm:text-sm font-medium text-[var(--text-main)] px-3 py-2 focus:outline-none focus:border-[var(--accent)] cursor-pointer rounded-[var(--radius-control)]"
            >
              <option value="relevance">Relevancia</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
              <option value="rating">Mejor calificados</option>
            </select>

            <button
              type="button"
              onClick={onClearSearch}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3.5 py-2 bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors cursor-pointer rounded-[var(--radius-control)]"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>

        {sortedResults.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedResults.map((product) => (
              <ProductCard
                key={`search-${product.id}`}
                product={product}
                isWishlisted={wishlistIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-[var(--radius-card)] p-10 text-center max-w-lg mx-auto">
            <SearchX className="w-10 h-10 text-[var(--text-subtle)] mx-auto mb-3 stroke-[1.5]" />
            <h3 className="font-display text-lg font-bold text-[var(--text-main)]">
              No encontramos coincidencias
            </h3>
            <p className="text-sm text-[var(--text-muted)] mt-1.5">
              Probá con otro término de búsqueda o seleccioná “Todas las categorías” en el buscador.
            </p>
            <button
              type="button"
              onClick={onClearSearch}
              className="mt-5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 cursor-pointer transition-colors rounded-[var(--radius-control)]"
            >
              Ver todo el catálogo
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
