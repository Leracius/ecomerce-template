import { useEffect, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import { CartItem, OrderConfirmation } from '../types/store';
import { formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 200;
const STANDARD_SHIPPING = 18;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta de Crédito / Débito');
  const [formError, setFormError] = useState('');
  const [order, setOrder] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingCost = freeShipping ? 0 : STANDARD_SHIPPING;
  const total = subtotal + shippingCost;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim()) {
      setFormError('Completá tu nombre, email y dirección de entrega para confirmar.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setFormError('Ingresá un correo electrónico válido.');
      return;
    }

    setFormError('');
    const orderNum = `EL-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrder({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      paymentMethod,
      items: [...items],
      subtotal,
      shipping: shippingCost,
      total,
      createdAt: new Date().toLocaleDateString('es-AR'),
    });
    onClearCart();
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setOrder(null);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={handleCloseAndReset}
    >
      <aside
        className="w-full max-w-md bg-[var(--bg-card)] text-[var(--text-main)] h-full flex flex-col shadow-2xl border-l border-[var(--border-color)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--header-bg)] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Volver al carrito"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer rounded-[var(--radius-control)] shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold truncate">
              {step === 'cart'
                ? 'Tu Carrito'
                : step === 'checkout'
                  ? 'Finalizar Compra'
                  : 'Pedido Confirmado'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="Cerrar carrito"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer rounded-[var(--radius-control)] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="px-4 sm:px-6 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border-color)] text-xs flex items-center gap-2 text-[var(--text-main)]">
                <Truck className="w-4 h-4 text-[var(--accent)] shrink-0" />
                {freeShipping ? (
                  <span className="font-semibold text-emerald-600">
                    ¡Tenés envío gratis en este pedido!
                  </span>
                ) : (
                  <span>
                    Te faltan{' '}
                    <strong className="tabular-nums text-[var(--accent)]">
                      {formatPrice(remainingForFree)}
                    </strong>{' '}
                    para envío gratis.
                  </span>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-[var(--text-subtle)] stroke-[1.5] mb-3" />
                  <p className="font-display text-lg font-bold text-[var(--text-main)]">
                    Tu carrito está vacío
                  </p>
                  <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xs">
                    Explorá nuestras laptops, smartphones, cámaras y accesorios para sumar productos.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 cursor-pointer transition-colors rounded-[var(--radius-control)]"
                  >
                    Seguir explorando
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-color)]">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="py-4 flex gap-3.5">
                      <div className="w-20 h-20 bg-[var(--bg-stage)] border border-[var(--border-color)] rounded-[var(--radius-control)] shrink-0 overflow-hidden">
                        <ProductVisual
                          name={product.name}
                          category={product.category}
                          image={product.image}
                          svgVariant={product.svgVariant}
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[var(--text-main)] line-clamp-2 leading-snug">
                            {product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Eliminar ${product.name}`}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center -mr-1.5 -mt-1 text-[var(--text-subtle)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0 rounded-[var(--radius-control)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                          {formatPrice(product.price)} c/u
                        </p>

                        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[var(--border-color)] h-10 sm:h-8 rounded-[var(--radius-control)]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                              aria-label="Disminuir cantidad"
                              className="w-9 sm:w-7 h-full flex items-center justify-center hover:bg-[var(--bg-subtle)] text-[var(--text-main)] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-[var(--text-main)] tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                              aria-label="Aumentar cantidad"
                              className="w-9 sm:w-7 h-full flex items-center justify-center hover:bg-[var(--bg-subtle)] text-[var(--text-main)] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[var(--accent)] tabular-nums">
                            {formatPrice(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-4 sm:p-6 border-t border-[var(--border-color)] bg-[var(--bg-subtle)] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[var(--text-main)] tabular-nums">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Envío</span>
                    <span className="font-semibold text-[var(--text-main)] tabular-nums">
                      {freeShipping ? 'Gratis' : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[var(--text-main)] pt-2 border-t border-[var(--border-color)]">
                    <span>Total</span>
                    <span className="text-[var(--accent)] tabular-nums">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full min-h-[44px] py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer rounded-[var(--radius-control)]"
                  >
                    Finalizar Compra
                  </button>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="w-full min-h-[40px] py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-y-auto">
            <div className="p-4 sm:p-6 space-y-4 flex-1">
              <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[var(--radius-control)] p-3.5 text-xs flex justify-between items-center">
                <span className="font-semibold text-[var(--text-main)]">
                  Resumen ({items.reduce((a, b) => a + b.quantity, 0)} ítems)
                </span>
                <span className="text-base font-bold text-[var(--accent)] tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>

              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-xs font-medium text-red-500 rounded-[var(--radius-control)]">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[var(--text-main)] mb-1"
                >
                  Nombre y apellido
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Martín Gómez"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-page)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[var(--radius-control)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-semibold text-[var(--text-main)] mb-1"
                >
                  Correo electrónico
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="martin@ejemplo.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-page)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[var(--radius-control)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[var(--text-main)] mb-1"
                >
                  Dirección de entrega
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Av. Santa Fe 2410, Piso 4, CABA"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-page)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[var(--radius-control)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-payment"
                  className="block text-xs font-semibold text-[var(--text-main)] mb-1"
                >
                  Método de pago
                </label>
                <select
                  id="checkout-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-page)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[var(--radius-control)] focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="Tarjeta de Crédito / Débito">Tarjeta de Crédito / Débito</option>
                  <option value="Transferencia Bancaria">Transferencia Bancaria</option>
                  <option value="Efectivo contra entrega">Efectivo contra entrega</option>
                </select>
              </div>
            </div>

            <div className="p-4 sm:p-6 border-t border-[var(--border-color)] bg-[var(--bg-subtle)]">
              <button
                type="submit"
                className="w-full min-h-[44px] py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer rounded-[var(--radius-control)]"
              >
                Confirmar Pedido · {formatPrice(total)}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt */}
        {step === 'confirmed' && order && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col">
            <div className="text-center py-4 border-b border-[var(--border-color)]">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Compra realizada con éxito
              </p>
              <h3 className="font-display text-xl font-bold text-[var(--text-main)] mt-1">
                Pedido #{order.orderNumber}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1 break-all">
                Enviamos el comprobante a {order.customerEmail}
              </p>
            </div>

            <div className="py-4 space-y-3 text-xs border-b border-[var(--border-color)]">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--text-muted)] shrink-0">Cliente</span>
                <span className="font-semibold text-[var(--text-main)] text-right break-words min-w-0">
                  {order.customerName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--text-muted)] shrink-0">Entrega</span>
                <span className="font-semibold text-[var(--text-main)] text-right break-words min-w-0">
                  {order.shippingAddress}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--text-muted)] shrink-0">Pago</span>
                <span className="font-semibold text-[var(--text-main)] text-right break-words min-w-0">
                  {order.paymentMethod}
                </span>
              </div>
            </div>

            <div className="py-4 space-y-2 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Detalle del pedido
              </p>
              {order.items.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between text-xs gap-3">
                  <span className="text-[var(--text-main)] truncate min-w-0">
                    {quantity}× {product.name}
                  </span>
                  <span className="font-semibold text-[var(--text-main)] tabular-nums shrink-0">
                    {formatPrice(product.price * quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-3 mt-3 border-t border-[var(--border-color)] flex justify-between text-sm font-bold text-[var(--text-main)]">
                <span>Total abonado</span>
                <span className="text-[var(--accent)] tabular-nums">{formatPrice(order.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseAndReset}
              className="w-full min-h-[44px] py-3 bg-[var(--btn-dark)] hover:bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer rounded-[var(--radius-control)]"
            >
              Volver a la tienda
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
