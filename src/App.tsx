import { useMemo, useState } from 'react';
import { PRODUCTS, CATEGORY_LABELS } from './data/products';
import { DEFAULT_THEME_CONFIG, getThemeCssVars } from './data/themes';
import {
  CategoryId,
  CartItem,
  Product,
  SearchCategoryFilter,
  ThemeConfig,
} from './types/store';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { CategoryBanners } from './components/CategoryBanners';
import { NewProductsSection, NewProductsTab } from './components/NewProductsSection';
import { HotDealBanner } from './components/HotDealBanner';
import { TopSellingSection } from './components/TopSellingSection';
import { SearchResultsSection } from './components/SearchResultsSection';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { FooterInfoTopic, NewsletterAndFooter } from './components/NewsletterAndFooter';
import { InfoModal } from './components/InfoModal';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import { AssistantDrawer } from './components/AssistantDrawer';

export default function App() {
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(DEFAULT_THEME_CONFIG);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<SearchCategoryFilter>('all');
  const [newProductsTab, setNewProductsTab] = useState<NewProductsTab>('all');
  const [activeNavSection, setActiveNavSection] = useState<string>('home');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [infoModalTopic, setInfoModalTopic] = useState<FooterInfoTopic | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const themeStyle = useMemo(() => getThemeCssVars(themeConfig), [themeConfig]);
  const heroFeaturedProduct = PRODUCTS[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const wishlistIdSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistIdSet.has(p.id)),
    [wishlistIdSet]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems]
  );

  const isSearchActive = searchQuery.trim().length > 0 || searchCategory !== 'all';

  const searchResults = useMemo(() => {
    if (!isSearchActive) return [];
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCat = searchCategory === 'all' || product.category === searchCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const catLabel = CATEGORY_LABELS[product.category].toLowerCase();
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [isSearchActive, searchQuery, searchCategory]);

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
    showToast(`Agregado al carrito: ${product.name}`);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(item.product.stock, quantity) }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        showToast(`Quitado de favoritos: ${product.name}`);
        return prev.filter((id) => id !== product.id);
      }
      showToast(`Guardado en favoritos: ${product.name}`);
      return [...prev, product.id];
    });
  };

  const handleMoveWishlistToCart = (product: Product) => {
    handleAddToCart(product, 1);
    setWishlistIds((prev) => prev.filter((id) => id !== product.id));
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateCategory = (target: CategoryId | 'home' | 'hot-deal' | 'top-selling') => {
    setActiveNavSection(target);
    if (target === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target === 'hot-deal') {
      scrollToElement('hot-deal');
      return;
    }
    if (target === 'top-selling') {
      scrollToElement('top-selling');
      return;
    }
    setNewProductsTab(target);
    scrollToElement('new-products');
  };

  const handleSelectBannerOrFooterCategory = (cat: CategoryId | 'hot-deal') => {
    handleNavigateCategory(cat);
  };

  const handleSearchSubmit = () => {
    if (isSearchActive) {
      scrollToElement('search-results');
    } else {
      scrollToElement('new-products');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchCategory('all');
  };

  const handleShopHotDeal = () => {
    const featuredDeal =
      PRODUCTS.find((p) => p.id === 'acc-headphones-anc') ||
      PRODUCTS.find((p) => p.isHotDeal) ||
      PRODUCTS[0];
    setQuickViewProduct(featuredDeal);
  };

  const handleAssistantFilterStorefront = (
    category: 'all' | CategoryId | 'hot-deal',
    query?: string
  ) => {
    if (query && query.trim()) {
      setSearchQuery(query.trim());
      setSearchCategory(category === 'hot-deal' ? 'all' : category);
      window.setTimeout(() => scrollToElement('search-results'), 80);
      return;
    }

    setSearchQuery('');
    setSearchCategory('all');
    if (category === 'all') {
      setNewProductsTab('all');
      window.setTimeout(() => scrollToElement('new-products'), 80);
      return;
    }
    handleNavigateCategory(category);
  };

  return (
    <div
      style={themeStyle}
      className="min-h-screen flex flex-col overflow-x-clip bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200"
    >
      <Header
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        searchCategory={searchCategory}
        onSearchCategoryChange={setSearchCategory}
        onSearchSubmit={handleSearchSubmit}
        wishlistCount={wishlistIds.length}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCustomizer={() => setIsCustomizerOpen(true)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        activeNavSection={activeNavSection}
        onNavigateCategory={handleNavigateCategory}
        onOpenInfoModal={(topic) => setInfoModalTopic(topic)}
      />

      <main className="flex-1">
        {isSearchActive ? (
          <SearchResultsSection
            query={searchQuery}
            categoryFilter={searchCategory}
            results={searchResults}
            wishlistIds={wishlistIdSet}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(product) => handleAddToCart(product, 1)}
            onQuickView={setQuickViewProduct}
            onClearSearch={handleClearSearch}
          />
        ) : (
          <HeroShowcase
            featuredProduct={heroFeaturedProduct}
            onExploreCatalog={() => scrollToElement('new-products')}
            onInspectFeatured={setQuickViewProduct}
            onJumpToHotDeal={() => scrollToElement('hot-deal')}
          />
        )}

        {themeConfig.showCategoryBanners && (
          <CategoryBanners
            bannerStyle={themeConfig.bannerStyle}
            onSelectCategory={handleSelectBannerOrFooterCategory}
          />
        )}

        <NewProductsSection
          products={PRODUCTS}
          activeTab={newProductsTab}
          gridColumns={themeConfig.gridColumns}
          onTabChange={(tab) => {
            setNewProductsTab(tab);
            if (tab !== 'all') setActiveNavSection(tab);
          }}
          wishlistIds={wishlistIdSet}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onQuickView={setQuickViewProduct}
        />

        {themeConfig.showHotDeal && (
          <HotDealBanner
            surfaceMode={themeConfig.surfaceMode}
            onShopHotDeal={handleShopHotDeal}
          />
        )}

        <TopSellingSection
          products={PRODUCTS}
          showComparisonColumns={themeConfig.showComparisonColumns}
          wishlistIds={wishlistIdSet}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={(product) => handleAddToCart(product, 1)}
          onQuickView={setQuickViewProduct}
        />
      </main>

      <NewsletterAndFooter
        onSelectCategory={handleSelectBannerOrFooterCategory}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenInfoModal={(topic) => setInfoModalTopic(topic)}
      />

      <ThemeCustomizer
        isOpen={isCustomizerOpen}
        onOpenChange={setIsCustomizerOpen}
        config={themeConfig}
        onChange={setThemeConfig}
      />

      <AssistantDrawer
        isOpen={isAssistantOpen}
        hideLauncher={
          isCartOpen ||
          isWishlistOpen ||
          Boolean(quickViewProduct) ||
          isCustomizerOpen ||
          Boolean(infoModalTopic)
        }
        products={PRODUCTS}
        cartItems={cartItems}
        cartSubtotal={cartSubtotal}
        onOpenChange={setIsAssistantOpen}
        onAddToCart={handleAddToCart}
        onOpenProductDetails={(product) => {
          setIsAssistantOpen(false);
          setQuickViewProduct(product);
        }}
        onFilterStorefront={handleAssistantFilterStorefront}
        onOpenCart={() => {
          setIsAssistantOpen(false);
          setIsCartOpen(true);
        }}
      />

      <QuickViewModal
        product={quickViewProduct}
        isWishlisted={quickViewProduct ? wishlistIdSet.has(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        items={wishlistProducts}
        onClose={() => setIsWishlistOpen(false)}
        onRemoveItem={(id) => setWishlistIds((prev) => prev.filter((itemId) => itemId !== id))}
        onMoveToCart={handleMoveWishlistToCart}
        onQuickView={setQuickViewProduct}
      />

      <InfoModal topic={infoModalTopic} onClose={() => setInfoModalTopic(null)} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-4 right-4 sm:left-auto sm:bottom-20 sm:right-5 z-40 bg-[var(--header-bg)] text-white text-xs font-medium px-4 py-3 shadow-lg border border-white/15 rounded-[var(--radius-control)] sm:max-w-xs break-words"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
