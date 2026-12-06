import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types/store';
import { CATEGORY_LABELS, formatPrice } from '../data/products';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface TopSellingSectionProps {
  products: Product[];
  showComparisonColumns: boolean;
  wishlistIds: Set<string>;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

function CompactTopWidget({
  title,
  items,
  onQuickView,
}: {
  title: string;
  items: Product[];
  onQuickView: (product: Product) => void;
}) {
  const [offset, setOffset] = useState(0);
  const visibleCount = Math.min(3, items.length);

  const visible: Product[] = [];
  for (let i = 0; i < visibleCount; i++) {
    visible.push(items[(offset + i) % items.length]);
  }

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-[var(--radius-card)] p-5">
      <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[var(--border-color)]">
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-main)] truncate">
          {title}
        </h3>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setOffset((prev) => (prev - 1 + items.length) % items.length)}
            aria-label={`Anterior en ${title}`}
            className="w-9 h-9 sm:w-7 sm:h-7 border border-[var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-muted)] flex items-center justify-center transition-colors cursor-pointer rounded-[var(--radius-control)]"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setOffset((prev) => (prev + 1) % items.length)}
            aria-label={`Siguiente en ${title}`}
            className="w-9 h-9 sm:w-7 sm:h-7 border border-[var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-muted)] flex items-center justify-center transition-colors cursor-pointer rounded-[var(--radius-control)]"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="divide-y divide-[var(--border-soft)]">
        {visible.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => onQuickView(product)}
            className="group w-full py-3 first:pt-0 last:pb-0 flex items-center gap-3.5 text-left cursor-pointer"
          >
            <div className="w-16 h-16 shrink-0 bg-[var(--bg-stage)] border border-[var(--border-color)] rounded-[var(--radius-control)] overflow-hidden">
              <ProductVisual
                name={product.name}
                category={product.category}
                image={product.image}
                svgVariant={product.svgVariant}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {product.brand} · {CATEGORY_LABELS[product.category]}
              </p>
              <p className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors truncate mt-0.5">
                {product.name}
              </p>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-sm font-bold text-[var(--text-main)]">
                  {formatPrice(product.price)}
                </span>
                {product.oldPrice && (
                  <span className="text-xs text-[var(--text-subtle)] line-through">
                    {formatPrice(product.oldPrice)}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function TopSellingSection({
  products,
  showComparisonColumns,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: TopSellingSectionProps) {
  const topSelling = products.filter((p) => p.isTopSelling);
  const [startIdx, setStartIdx] = useState(0);

  const visibleCount = Math.min(4, topSelling.length);
  const visibleTop: Product[] = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleTop.push(topSelling[(startIdx + i) % topSelling.length]);
  }

  const laptopsList = products.filter((p) => p.category === 'laptops');
  const phonesAndCamerasList = products.filter(
    (p) => p.category === 'smartphones' || p.category === 'cameras'
  );
  const accessoriesList = products.filter((p) => p.category === 'accessories');

  return (
    <section
      id="top-selling"
      className="py-12 sm:py-16 bg-[var(--bg-subtle)] border-t border-[var(--border-color)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
                Selección Profesional
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] tracking-tight mt-1">
                Más Elegidos
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setStartIdx((prev) => (prev - 1 + topSelling.length) % topSelling.length)
                }
                aria-label="Más elegidos anteriores"
                className="w-10 h-10 sm:w-8 sm:h-8 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)] flex items-center justify-center transition-colors cursor-pointer rounded-[var(--radius-control)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setStartIdx((prev) => (prev + 1) % topSelling.length)}
                aria-label="Siguientes más elegidos"
                className="w-10 h-10 sm:w-8 sm:h-8 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)] flex items-center justify-center transition-colors cursor-pointer rounded-[var(--radius-control)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleTop.map((product) => (
              <ProductCard
                key={`top-${product.id}`}
                product={product}
                isWishlisted={wishlistIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </div>

        {showComparisonColumns && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CompactTopWidget
              title="Top Laptops"
              items={laptopsList}
              onQuickView={onQuickView}
            />
            <CompactTopWidget
              title="Smartphones y Cámaras"
              items={phonesAndCamerasList}
              onQuickView={onQuickView}
            />
            <CompactTopWidget
              title="Audio y Accesorios"
              items={accessoriesList}
              onQuickView={onQuickView}
            />
          </div>
        )}
      </div>
    </section>
  );
}
