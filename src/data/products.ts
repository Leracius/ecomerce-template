import { CategoryId, Product } from '../types/store';
import catalogData from './catalog.json';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  laptops: 'Laptops',
  smartphones: 'Smartphones',
  cameras: 'Cámaras',
  accessories: 'Accesorios',
};

export const PRODUCTS: Product[] = catalogData as Product[];

export function formatPrice(amount: number): string {
  return '$' + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(amount);
}
