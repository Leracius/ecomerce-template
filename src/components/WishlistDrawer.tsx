import { useEffect } from 'react';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Product } from '../types/store';
import { CATEGORY_LABELS, formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface WishlistDrawerProps {
  isOpen: boolean;
  items: Product[];
  onClose: () => void;
  onRemoveItem: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function WishlistDrawer({
  isOpen,
  items,
  onClose,
  onRemoveItem,
  onMoveToCart,
  onQuickView,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lista de favoritos"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-[var(--bg-card)] text-[var(--text-main)] h-full flex flex-col shadow-2xl border-l border-[var(--border-color)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--header-bg)] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Heart className="w-4 h-4 text-[var(--accent)] fill-[var(--accent)] shrink-0" />
            <h2 className="font-display text-lg font-bold truncate">Favoritos ({items.length})</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar favoritos"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer rounded-[var(--radius-control)] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-12 h-12 text-[var(--text-subtle)] stroke-[1.5] mb-3" />
              <p className="font-display text-lg font-bold text-[var(--text-main)]">
                Todavía no guardaste favoritos
              </p>
              <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xs">
                Tocá el corazón en cualquier producto para guardarlo acá y compararlo más tarde.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 min-h-[44px] bg-[var(--btn-dark)] hover:bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 cursor-pointer transition-colors rounded-[var(--radius-control)]"
              >
                Explorar productos
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-color)]">
              {items.map((product) => (
                <li key={product.id} className="py-4 flex gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onQuickView(product);
                    }}
                    className="w-20 h-20 bg-[var(--bg-stage)] border border-[var(--border-color)] rounded-[var(--radius-control)] shrink-0 overflow-hidden cursor-pointer"
                  >
                    <ProductVisual
                      name={product.name}
                      category={product.category}
                      image={product.image}
                      svgVariant={product.svgVariant}
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          {CATEGORY_LABELS[product.category]}
                        </span>
                        <h3 className="text-sm font-semibold text-[var(--text-main)] line-clamp-1">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Quitar ${product.name} de favoritos`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center -mr-1.5 -mt-1 text-[var(--text-subtle)] hover:text-[var(--accent)] cursor-pointer shrink-0 rounded-[var(--radius-control)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm font-bold text-[var(--accent)]">
                        {formatPrice(product.price)}
                      </span>
                      {product.oldPrice && (
                        <span className="text-xs text-[var(--text-subtle)] line-through">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onMoveToCart(product)}
                      className="mt-2.5 w-full min-h-[40px] py-2 px-3 bg-[var(--btn-dark)] hover:bg-[var(--accent)] text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer rounded-[var(--radius-control)]"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Mover al Carrito</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
