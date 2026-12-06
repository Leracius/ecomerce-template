import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CategoryId, GridDensity, Product } from '../types/store';
import { ProductCard } from './ProductCard';

export type NewProductsTab = 'all' | CategoryId;

interface NewProductsSectionProps {
  products: Product[];
  activeTab: NewProductsTab;
  gridColumns: GridDensity;
  onTabChange: (tab: NewProductsTab) => void;
  wishlistIds: Set<string>;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

const TABS: { id: NewProductsTab; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'laptops', label: 'Laptops' },
  { id: 'smartphones', label: 'Smartphones' },
  { id: 'cameras', label: 'Cámaras' },
  { id: 'accessories', label: 'Accesorios' },
];

export function NewProductsSection({
  products,
  activeTab,
  gridColumns,
  onTabChange,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: NewProductsSectionProps) {
  const [startIndex, setStartIndex] = useState(0);

  const filtered =
    activeTab === 'all' ? products : products.filter((p) => p.category === activeTab);

  useEffect(() => {
    setStartIndex(0);
  }, [activeTab, gridColumns]);

  const visibleCount = Math.min(gridColumns, filtered.length);
  const canNavigate = filtered.length > visibleCount;

  const visibleProducts: Product[] = [];
  for (let i = 0; i < visibleCount; i++) {
    const idx = (startIndex + i) % filtered.length;
    visibleProducts.push(filtered[idx]);
  }

  const handlePrev = () => {
    if (!canNavigate) return;
    setStartIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
  };

  const handleNext = () => {
    if (!canNavigate) return;
    setStartIndex((prev) => (prev + 1) % filtered.length);
  };

  return (
    <section id="new-products" className="py-10 sm:py-14 bg-[var(--bg-page)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Lanzamientos Recientes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] tracking-tight mt-1">
              Nuevos Productos
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Segmented Filter Control */}
            <div
              role="tablist"
              aria-label="Categorías de nuevos productos"
              className="flex flex-wrap items-center gap-1 p-1 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[var(--radius-control)] max-w-full"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onTabChange(tab.id)}
                    className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer rounded-[calc(var(--radius-control)-2px)] ${
                      isActive
                        ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-xs border border-[var(--border-color)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs text-[var(--text-muted)] tabular-nums mr-1">
                {startIndex + 1} / {filtered.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                disabled={!canNavigate}
                aria-label="Productos anteriores"
                className="w-10 h-10 sm:w-8 sm:h-8 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer rounded-[var(--radius-control)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!canNavigate}
                aria-label="Siguientes productos"
                className="w-10 h-10 sm:w-8 sm:h-8 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-[var(--text-main)] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer rounded-[var(--radius-control)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-6 ${
            gridColumns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          {visibleProducts.map((product) => (
            <ProductCard
              key={`${activeTab}-${product.id}`}
              product={product}
              isWishlisted={wishlistIds.has(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
