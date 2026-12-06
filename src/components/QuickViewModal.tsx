import { useEffect, useState } from 'react';
import { X, Star, Heart, ShoppingCart, Plus, Minus, Check } from 'lucide-react';
import { Product } from '../types/store';
import { CATEGORY_LABELS, formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function QuickViewModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const fullStars = Math.round(product.rating);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[var(--bg-card)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[var(--radius-card)] shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista rápida"
          className="absolute top-3 right-3 z-20 w-11 h-11 sm:w-9 sm:h-9 bg-[var(--bg-card)] hover:bg-[var(--accent)] text-[var(--text-main)] hover:text-white border border-[var(--border-color)] rounded-[var(--radius-control)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Stage */}
        <div className="bg-[var(--bg-stage)] p-4 sm:p-8 flex items-center justify-center relative min-h-[220px] sm:min-h-[280px]">
          <div className="w-full aspect-[4/3] overflow-hidden rounded-[var(--radius-control)]">
            <ProductVisual
              name={product.name}
              category={product.category}
              image={product.image}
              svgVariant={product.svgVariant}
            />
          </div>

          <div className="absolute top-4 left-4 flex items-center gap-1.5">
            {product.discountPercent && (
              <span className="bg-[var(--bg-card)] border border-[var(--accent)] text-[var(--accent)] text-xs font-bold px-2.5 py-1 tabular-nums rounded-[var(--radius-control)]">
                -{product.discountPercent}%
              </span>
            )}
            {product.isNew && (
              <span className="bg-[var(--accent)] text-white text-xs font-bold px-2.5 py-1 rounded-[var(--radius-control)]">
                NUEVO
              </span>
            )}
          </div>
        </div>

        {/* Right Purchase & Specs Module */}
        <div className="p-5 sm:p-8 flex flex-col min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <span>{CATEGORY_LABELS[product.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{product.brand}</span>
          </div>

          <h2
            id="quick-view-title"
            className="font-display text-xl sm:text-2xl font-bold text-[var(--text-main)] mt-1.5 pr-10 sm:pr-8 break-words"
          >
            {product.name}
          </h2>

          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((starIdx) => (
                <Star
                  key={starIdx}
                  className={`w-3.5 h-3.5 ${
                    starIdx <= fullStars
                      ? 'fill-[var(--accent)] text-[var(--accent)]'
                      : 'fill-[var(--border-color)] text-[var(--border-color)]'
                  }`}
                />
              ))}
              <span className="ml-1 font-semibold text-[var(--text-main)] tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[var(--text-muted)] tabular-nums">
                ({product.reviewCount} reseñas)
              </span>
            </div>
            <span className="text-[var(--border-color)]">|</span>
            <span className="font-semibold text-emerald-600 tabular-nums">
              En stock ({product.stock} disponibles)
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-3 tabular-nums">
            <span className="text-2xl sm:text-3xl font-extrabold text-[var(--accent)]">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-base text-[var(--text-subtle)] line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <p className="mt-3 text-sm text-[var(--text-muted)] leading-relaxed">
            {product.shortDescription}
          </p>

          <div className="mt-5 border border-[var(--border-color)] rounded-[var(--radius-control)] overflow-hidden divide-y divide-[var(--border-soft)]">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-1 sm:grid-cols-5 px-3 py-2 text-xs gap-0.5 sm:gap-2 bg-[var(--bg-card)] odd:bg-[var(--bg-subtle)]"
              >
                <span className="sm:col-span-2 font-semibold text-[var(--text-muted)]">
                  {spec.label}
                </span>
                <span className="sm:col-span-3 text-[var(--text-main)] font-medium break-words">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center border border-[var(--border-color)] h-11 bg-[var(--bg-card)] rounded-[var(--radius-control)]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Restar cantidad"
                className="w-10 h-full flex items-center justify-center text-[var(--text-main)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-[var(--text-main)] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                aria-label="Sumar cantidad"
                className="w-10 h-full flex items-center justify-center text-[var(--text-main)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 min-w-[160px] h-11 px-4 sm:px-5 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-[var(--radius-control)] whitespace-nowrap ${
                addedFeedback
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Agregado al Carrito</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>Agregar al Carrito</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product)}
              aria-label={isWishlisted ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              className={`h-11 px-3.5 border transition-colors flex items-center justify-center cursor-pointer rounded-[var(--radius-control)] ${
                isWishlisted
                  ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[var(--accent)]' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
