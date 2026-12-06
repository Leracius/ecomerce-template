export type CategoryId = 'laptops' | 'smartphones' | 'cameras' | 'accessories';

export type SearchCategoryFilter = 'all' | CategoryId;

export type SvgHardwareVariant =
  | 'workstation-laptop'
  | 'ultrabook-silver'
  | 'gaming-laptop'
  | 'smartphone-dark'
  | 'smartphone-bar'
  | 'smartphone-fold'
  | 'camera-cinema'
  | 'camera-action'
  | 'camera-lens'
  | 'portable-ssd'
  | 'studio-mic';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  isNew?: boolean;
  isTopSelling?: boolean;
  isHotDeal?: boolean;
  rating: number;
  reviewCount: number;
  stock: number;
  image?: string;
  svgVariant?: SvgHardwareVariant;
  shortDescription: string;
  specs: ProductSpec[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
}

export type PalettePresetId = 'cobalt' | 'emerald' | 'amber' | 'violet' | 'crimson' | 'custom';
export type SurfaceMode = 'light' | 'dark';
export type ShapeStyle = 'sharp' | 'balanced' | 'rounded';
export type BannerStyle = 'dark-scrim' | 'brand-tint' | 'split-editorial';
export type GridDensity = 3 | 4;

export interface ThemeConfig {
  paletteId: PalettePresetId;
  customAccent: string;
  surfaceMode: SurfaceMode;
  shapeStyle: ShapeStyle;
  bannerStyle: BannerStyle;
  gridColumns: GridDensity;
  showCategoryBanners: boolean;
  showHotDeal: boolean;
  showComparisonColumns: boolean;
}

export type AssistantAction =
  | { type: 'add_to_cart'; productId: string; quantity: number }
  | { type: 'open_product_details'; productId: string }
  | {
      type: 'filter_storefront';
      category: 'all' | CategoryId | 'hot-deal';
      query?: string;
    }
  | { type: 'open_cart' };

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedProductIds?: string[];
  actionLabels?: string[];
  hasCartAction?: boolean;
  isError?: boolean;
}

