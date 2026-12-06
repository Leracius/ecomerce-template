import { CategoryId, Product } from '../types/store';
import { CATALOG } from './catalog.mjs';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  laptops: 'Laptops',
  smartphones: 'Smartphones',
  cameras: 'Cámaras',
  accessories: 'Accesorios',
};

export const PRODUCTS: Product[] = CATALOG as Product[];

export function formatPrice(amount: number): string {
  return '$' + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(amount);
}
