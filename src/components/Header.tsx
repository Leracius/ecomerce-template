import { useState } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  SlidersHorizontal,
  Bot,
} from 'lucide-react';
import { CategoryId, SearchCategoryFilter } from '../types/store';
import { formatPrice } from '../data/products';

interface HeaderProps {
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  searchCategory: SearchCategoryFilter;
  onSearchCategoryChange: (cat: SearchCategoryFilter) => void;
  onSearchSubmit: () => void;
  wishlistCount: number;
  cartCount: number;
  cartSubtotal: number;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenCustomizer: () => void;
  onOpenAssistant: () => void;
  activeNavSection: string;
  onNavigateCategory: (cat: CategoryId | 'home' | 'hot-deal' | 'top-selling') => void;
  onOpenInfoModal: (topic: 'shipping' | 'warranty') => void;
}

export function Header({
  searchQuery,
  onSearchQueryChange,
  searchCategory,
  onSearchCategoryChange,
  onSearchSubmit,
  wishlistCount,
  cartCount,
  cartSubtotal,
  onOpenWishlist,
  onOpenCart,
  onOpenCustomizer,
  onOpenAssistant,
  activeNavSection,
  onNavigateCategory,
  onOpenInfoModal,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: CategoryId | 'home' | 'hot-deal' | 'top-selling'; label: string }[] = [
    { id: 'home', label: 'Inicio' },
    { id: 'laptops', label: 'Laptops' },
    { id: 'smartphones', label: 'Smartphones' },
    { id: 'cameras', label: 'Cámaras' },
    { id: 'accessories', label: 'Accesorios' },
    { id: 'hot-deal', label: 'Edición -30%' },
  ];

  const announcements: {
    id: string;
    highlight: string;
    text: string;
    action?: () => void;
  }[] = [
    {
      id: 'promo-hot-deal',
      highlight: 'Hasta 30% OFF',
      text: 'en Edición Limitada de audio y periféricos',
      action: () => onNavigateCategory('hot-deal'),
    },
    {
      id: 'cuotas-12',
      highlight: '12 cuotas sin interés',
      text: 'con tarjetas bancarias seleccionadas',
    },
    {
      id: 'pagos',
      highlight: 'Medios de pago:',
      text: 'Visa · Mastercard · Amex · Transferencia · Mercado Pago',
    },
    {
      id: 'promo-transfer',
      highlight: '15% OFF adicional',
      text: 'abonando por Transferencia Bancaria',
    },
    {
      id: 'envio-gratis',
      highlight: 'Envío sin cargo',
      text: 'asegurado a todo el país desde $200',
      action: () => onOpenInfoModal('shipping'),
    },
    {
      id: 'cuotas-6',
      highlight: '6 cuotas sin interés',
      text: 'en toda la línea de Laptops y Cámaras',
      action: () => onNavigateCategory('laptops'),
    },
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <header className="w-full">
      {/* Infinite Marquee Announcement Bar */}
      <div
        role="region"
        aria-label="Promociones, cuotas sin interés y métodos de pago"
        className="marquee-container relative w-full h-9 bg-[var(--topbar-bg)] text-slate-200 border-b border-white/10 overflow-hidden flex items-center select-none"
      >
        {/* Edge Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-14 bg-gradient-to-r from-[var(--topbar-bg)] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-14 bg-gradient-to-l from-[var(--topbar-bg)] to-transparent z-10"
        />

        <div className="animate-marquee items-center">
          {/* Primary Accessible Track */}
          <div className="flex items-center shrink-0">
            {announcements.map((item) => (
              <div key={item.id} className="inline-flex items-center shrink-0">
                {item.action ? (
                  <button
                    type="button"
                    onClick={item.action}
                    className="inline-flex items-center gap-1.5 px-4 py-1 text-xs tracking-wide whitespace-nowrap hover:text-white transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-white underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                      {item.highlight}
                    </span>
                    <span className="text-slate-300">{item.text}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1 text-xs tracking-wide whitespace-nowrap">
                    <span className="font-bold text-white">{item.highlight}</span>
                    <span className="text-slate-300">{item.text}</span>
                  </span>
                )}
                <span aria-hidden="true" className="text-slate-600 text-xs px-2 select-none">
                  /
                </span>
              </div>
            ))}
          </div>

          {/* Seamless Duplicate Track (hidden from screen readers & keyboard tab order) */}
          <div className="flex items-center shrink-0" aria-hidden="true">
            {announcements.map((item) => (
              <div key={`${item.id}-dup`} className="inline-flex items-center shrink-0">
                {item.action ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={item.action}
                    className="inline-flex items-center gap-1.5 px-4 py-1 text-xs tracking-wide whitespace-nowrap hover:text-white transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-white underline decoration-[var(--accent)] decoration-2 underline-offset-4">
                      {item.highlight}
                    </span>
                    <span className="text-slate-300">{item.text}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1 text-xs tracking-wide whitespace-nowrap">
                    <span className="font-bold text-white">{item.highlight}</span>
                    <span className="text-slate-300">{item.text}</span>
                  </span>
                )}
                <span className="text-slate-600 text-xs px-2 select-none">/</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slim Utility Strip */}
      <div className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[40px] py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onOpenInfoModal('shipping')}
              className="hover:text-[var(--text-main)] transition-colors truncate min-h-[32px] inline-flex items-center cursor-pointer"
            >
              <span className="sm:hidden">Envío desde $200</span>
              <span className="hidden sm:inline">Envío asegurado desde $200</span>
            </button>
            <span className="hidden sm:inline text-[var(--border-color)] shrink-0" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onOpenInfoModal('warranty')}
              className="hidden sm:inline hover:text-[var(--text-main)] transition-colors whitespace-nowrap cursor-pointer"
            >
              Garantía oficial 12 meses
            </button>
            <span className="hidden md:inline text-[var(--border-color)] shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="hidden md:inline tabular-nums whitespace-nowrap">
              +54 11 4820-9100
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCustomizer}
            className="inline-flex items-center gap-1.5 min-h-[32px] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Personalizar Demo</span>
          </button>
        </div>
      </div>

      {/* Main Clean Architectural Header */}
      <div className="bg-[var(--nav-bg)] border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4 lg:gap-8">
            {/* Wordmark */}
            <button
              type="button"
              onClick={() => {
                onSearchQueryChange('');
                onSearchCategoryChange('all');
                onNavigateCategory('home');
              }}
              className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="w-2.5 h-2.5 rounded-xs bg-[var(--accent)] inline-block" />
              <span>Electro</span>
            </button>

            {/* Desktop Clean Navigation Links */}
            <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => {
                const isActive = activeNavSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigateCategory(item.id)}
                    className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[var(--accent)] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Search (Compact Desktop) + Wishlist + Cart */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {/* Desktop inline search */}
              <form
                onSubmit={handleFormSubmit}
                className="hidden xl:flex items-center h-9 bg-[var(--bg-subtle)] border border-[var(--border-color)] focus-within:border-[var(--accent)] rounded-[var(--radius-control)] overflow-hidden"
              >
                <label htmlFor="header-category-desktop" className="sr-only">
                  Categoría
                </label>
                <select
                  id="header-category-desktop"
                  value={searchCategory}
                  onChange={(e) => onSearchCategoryChange(e.target.value as SearchCategoryFilter)}
                  className="bg-transparent text-xs font-medium text-[var(--text-muted)] pl-3 pr-2 h-full border-r border-[var(--border-color)] focus:outline-none cursor-pointer"
                >
                  <option value="all">Todo</option>
                  <option value="laptops">Laptops</option>
                  <option value="smartphones">Smartphones</option>
                  <option value="cameras">Cámaras</option>
                  <option value="accessories">Accesorios</option>
                </select>
                <div className="relative flex items-center">
                  <label htmlFor="header-search-desktop" className="sr-only">
                    Buscar productos
                  </label>
                  <input
                    id="header-search-desktop"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    placeholder="Buscar hardware..."
                    className="w-44 px-3 text-xs text-[var(--text-main)] placeholder:text-[var(--text-subtle)] bg-transparent focus:outline-none pr-6"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchQueryChange('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-1.5 text-[var(--text-subtle)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  aria-label="Buscar"
                  className="px-2.5 h-full text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* AI Assistant */}
              <button
                type="button"
                onClick={onOpenAssistant}
                aria-label="Abrir asistente de compras con IA"
                className="hidden sm:inline-flex h-11 lg:h-9 px-3 items-center justify-center gap-1.5 border border-[var(--accent)]/40 bg-[var(--accent-soft)] hover:bg-[var(--accent)] text-[var(--accent)] hover:text-white rounded-[var(--radius-control)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bot className="w-4 h-4 shrink-0" />
                <span>Asistente</span>
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={`Abrir lista de favoritos (${wishlistCount})`}
                className="relative h-11 lg:h-9 min-w-[44px] px-3 lg:px-2.5 inline-flex items-center justify-center gap-1.5 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] rounded-[var(--radius-control)] transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4 text-[var(--text-muted)]" />
                <span className="text-xs font-semibold tabular-nums">{wishlistCount}</span>
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Abrir carrito de compras (${cartCount})`}
                className="h-11 lg:h-9 min-w-[44px] px-3.5 inline-flex items-center justify-center gap-2 bg-[var(--btn-dark)] hover:bg-[var(--accent)] text-white rounded-[var(--radius-control)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="text-xs font-semibold tabular-nums">{cartCount}</span>
                {cartSubtotal > 0 && (
                  <span className="hidden sm:inline text-xs font-bold tabular-nums border-l border-white/20 pl-2">
                    {formatPrice(cartSubtotal)}
                  </span>
                )}
              </button>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                className="lg:hidden h-11 w-11 inline-flex items-center justify-center border border-[var(--border-color)] text-[var(--text-main)] rounded-[var(--radius-control)] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Tablet/Mobile Clean Search Bar (< xl) */}
          <form
            onSubmit={handleFormSubmit}
            className="xl:hidden flex items-stretch h-11 bg-[var(--bg-subtle)] border border-[var(--border-color)] focus-within:border-[var(--accent)] rounded-[var(--radius-control)] overflow-hidden"
          >
            <label htmlFor="header-category-mobile" className="sr-only">
              Categoría
            </label>
            <select
              id="header-category-mobile"
              value={searchCategory}
              onChange={(e) => onSearchCategoryChange(e.target.value as SearchCategoryFilter)}
              className="bg-[var(--bg-stage)] text-[var(--text-main)] text-xs font-medium px-2.5 sm:px-3 border-r border-[var(--border-color)] focus:outline-none cursor-pointer max-w-[105px] sm:max-w-[170px] truncate shrink-0"
            >
              <option value="all">Todo</option>
              <option value="laptops">Laptops</option>
              <option value="smartphones">Smartphones</option>
              <option value="cameras">Cámaras</option>
              <option value="accessories">Accesorios</option>
            </select>
            <div className="relative flex-1 min-w-0 flex items-center">
              <label htmlFor="header-search-mobile" className="sr-only">
                Buscar productos
              </label>
              <input
                id="header-search-mobile"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Buscar hardware..."
                className="w-full min-w-0 h-full px-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-subtle)] bg-transparent focus:outline-none pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-1.5 w-8 h-8 flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              aria-label="Buscar"
              className="min-w-[44px] px-3.5 sm:px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Buscar</span>
            </button>
          </form>

          {/* Mobile Nav Drawer */}
          {mobileMenuOpen && (
            <nav aria-label="Menú móvil" className="lg:hidden pt-2 border-t border-[var(--border-color)]">
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-sm font-medium">
                {navItems.map((item) => {
                  const isActive = activeNavSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateCategory(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-[var(--radius-control)] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-main)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAssistant();
                    }}
                    className="w-full min-h-[44px] text-left px-3 py-2.5 rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Bot className="w-4 h-4 shrink-0" />
                    <span>Asistente IA</span>
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
