import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Product } from '../types/store';
import { formatPrice } from '../data/products';

interface HeroShowcaseProps {
  featuredProduct: Product;
  onExploreCatalog: () => void;
  onInspectFeatured: (product: Product) => void;
  onJumpToHotDeal: () => void;
}

export function HeroShowcase({
  featuredProduct,
  onExploreCatalog,
  onInspectFeatured,
  onJumpToHotDeal,
}: HeroShowcaseProps) {
  return (
    <section aria-label="Destacado principal" className="py-6 sm:py-8 bg-[var(--bg-page)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Editorial Pitch */}
          <div className="lg:col-span-7 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[var(--radius-card)] p-5 sm:p-10 lg:p-11 flex flex-col justify-between">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
                Colección 2026 · Ingeniería de Precisión
              </p>
              <h1 className="font-display text-[1.75rem] sm:text-4xl lg:text-5xl font-extrabold text-[var(--text-main)] tracking-tight leading-[1.1] mt-3 text-balance">
                Tecnología diseñada para crear sin límites.
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[var(--text-muted)] max-w-xl leading-relaxed">
                Estaciones portátiles de aluminio, óptica mirrorless Full-Frame, smartphones insignia y audio profesional con calibración de estudio.
              </p>

              <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-[var(--radius-control)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Explorar Catálogo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onJumpToHotDeal}
                  className="min-h-[44px] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] border border-[var(--border-color)] text-xs sm:text-sm font-semibold px-5 py-3 rounded-[var(--radius-control)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Edición Limitada -30%</span>
                </button>
              </div>
            </div>

            {/* Quiet Engineering Metrics Row */}
            <div className="mt-8 pt-6 border-t border-[var(--border-color)] grid grid-cols-3 gap-2.5 sm:gap-4">
              <div>
                <p className="font-display text-sm sm:text-xl font-bold text-[var(--text-main)] tabular-nums">
                  24–48 hs
                </p>
                <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                  Envío asegurado
                </p>
              </div>
              <div>
                <p className="font-display text-sm sm:text-xl font-bold text-[var(--text-main)] tabular-nums">
                  12 meses
                </p>
                <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                  Garantía oficial
                </p>
              </div>
              <div>
                <p className="font-display text-sm sm:text-xl font-bold text-[var(--text-main)] tabular-nums">
                  30 días
                </p>
                <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                  Prueba sin cargo
                </p>
              </div>
            </div>
          </div>

          {/* Right Studio Hardware Showcase */}
          <button
            type="button"
            onClick={() => onInspectFeatured(featuredProduct)}
            className="lg:col-span-5 group relative min-h-[300px] sm:min-h-[360px] lg:min-h-0 bg-[var(--bg-stage)] border border-[var(--border-color)] rounded-[var(--radius-card)] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <img
              src={featuredProduct.image}
              alt={featuredProduct.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"
            />
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 bg-[var(--bg-card)]/95 backdrop-blur-md border border-[var(--border-color)] rounded-[var(--radius-control)] p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-lg">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Producto insignia
                </p>
                <p className="text-sm sm:text-base font-bold text-[var(--text-main)] truncate mt-0.5">
                  {featuredProduct.name}
                </p>
                <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
                  <span className="text-sm font-bold text-[var(--text-main)]">
                    {formatPrice(featuredProduct.price)}
                  </span>
                  {featuredProduct.oldPrice && (
                    <span className="text-xs text-[var(--text-subtle)] line-through">
                      {formatPrice(featuredProduct.oldPrice)}
                    </span>
                  )}
                </div>
              </div>
              <span className="w-10 h-10 shrink-0 rounded-full bg-[var(--accent)] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
