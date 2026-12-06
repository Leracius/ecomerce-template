import { useState } from 'react';
import { Heart, Eye, ShoppingBag, Star, Check } from 'lucide-react';
import { Product } from '../types/store';
import { CATEGORY_LABELS, formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAddClick = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)]/60 hover:-translate-y-0.5 hover:shadow-lg rounded-[var(--radius-card)] overflow-hidden transition-all duration-200 flex flex-col">
      {/* Studio Image Stage */}
      <div className="relative aspect-[4/3] w-full bg-[var(--bg-stage)] overflow-hidden">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Ver detalles de ${product.name}`}
          className="w-full h-full block cursor-pointer"
        >
          <ProductVisual
            name={product.name}
            category={product.category}
            image={product.image}
            svgVariant={product.svgVariant}
          />
        </button>

        {/* Quiet Top-Left Status Label (Max 1 subtle tag) */}
        {(product.discountPercent || product.isNew) && (
          <span
            className={`absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 tabular-nums rounded-[var(--radius-control)] ${
              product.discountPercent
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--bg-card)]/90 text-[var(--text-main)] border border-[var(--border-color)]'
            }`}
          >
            {product.discountPercent ? `-${product.discountPercent}%` : 'Nuevo'}
          </span>
        )}

        {/* Quick Utility Buttons Top-Right */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(product)}
            aria-label={isWishlisted ? 'Quitar de favoritos' : 'Agregar a favoritos'}
            className={`w-10 h-10 sm:w-8 sm:h-8 rounded-full border backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : 'bg-[var(--bg-card)]/90 border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]'
            }`}
          >
            <Heart className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Vista rápida de ${product.name}`}
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-[var(--bg-card)]/90 border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--text-main)] backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>

      {/* Product Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Clean Unboxed Metadata with Separator */}
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
          <span>{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span>{CATEGORY_LABELS[product.category]}</span>
        </div>

        <h3 className="mt-1.5">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left text-[15px] font-semibold text-[var(--text-main)] hover:text-[var(--accent)] transition-colors line-clamp-2 min-h-[2.6rem] cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        {/* Price & Rating Row */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-lg font-bold text-[var(--text-main)]">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-xs text-[var(--text-subtle)] line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <div
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] tabular-nums"
            aria-label={`Calificación ${product.rating} de 5`}
          >
            <Star className="w-3.5 h-3.5 fill-[var(--accent)] text-[var(--accent)]" />
            <span className="text-[var(--text-main)] font-semibold">
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Refined Action CTA */}
        <div className="mt-auto pt-4">
          <div className="pt-3.5 border-t border-[var(--border-soft)]">
            <button
              type="button"
              onClick={handleAddClick}
              className={`w-full min-h-[44px] sm:min-h-[40px] py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-[var(--radius-control)] border ${
                justAdded
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-[var(--bg-subtle)] hover:bg-[var(--accent)] text-[var(--text-main)] hover:text-white border-[var(--border-color)] hover:border-[var(--accent)]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Agregado al carrito</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Agregar al Carrito</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
