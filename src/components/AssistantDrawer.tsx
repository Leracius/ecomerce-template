import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  X,
  Send,
  RotateCcw,
  ShoppingCart,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import { AssistantAction, AssistantChatMessage, CartItem, Product } from '../types/store';
import { CATEGORY_LABELS, formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface AssistantDrawerProps {
  isOpen: boolean;
  hideLauncher?: boolean;
  products: Product[];
  cartItems: CartItem[];
  cartSubtotal: number;
  onOpenChange: (open: boolean) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onOpenProductDetails: (product: Product) => void;
  onFilterStorefront: (
    category: 'all' | 'laptops' | 'smartphones' | 'cameras' | 'accessories' | 'hot-deal',
    query?: string
  ) => void;
  onOpenCart: () => void;
}

const QUICK_PROMPTS = [
  'Tengo $1.200, ¿qué laptop me recomendás?',
  'Busco auriculares para trabajar con silencio',
  'Armame un combo de accesorios por menos de $450',
  'Mostrame los detalles de la cámara Lumina X-Pro',
];

export function AssistantDrawer({
  isOpen,
  hideLauncher = false,
  products,
  cartItems,
  cartSubtotal,
  onOpenChange,
  onAddToCart,
  onOpenProductDetails,
  onFilterStorefront,
  onOpenCart,
}: AssistantDrawerProps) {
  const [messages, setMessages] = useState<AssistantChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const productsById = new Map<string, Product>(products.map((p) => [p.id, p]));

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onOpenChange]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const executeActions = (actions: AssistantAction[]): { labels: string[]; hasCartAction: boolean } => {
    const labels: string[] = [];
    let hasCartAction = false;

    for (const action of actions) {
      if (action.type === 'add_to_cart') {
        const product = productsById.get(action.productId);
        if (product) {
          onAddToCart(product, action.quantity);
          labels.push(`Agregado al carrito: ${product.name} (×${action.quantity})`);
          hasCartAction = true;
        }
      } else if (action.type === 'open_product_details') {
        const product = productsById.get(action.productId);
        if (product) {
          onOpenProductDetails(product);
          labels.push(`Ficha abierta: ${product.name}`);
        }
      } else if (action.type === 'filter_storefront') {
        onFilterStorefront(action.category, action.query);
        const targetLabel =
          action.category === 'all'
            ? action.query
              ? `Búsqueda: “${action.query}”`
              : 'Catálogo completo'
            : action.category === 'hot-deal'
              ? 'Edición Limitada -30%'
              : CATEGORY_LABELS[action.category];
        labels.push(`Tienda filtrada en: ${targetLabel}`);
      } else if (action.type === 'open_cart') {
        onOpenCart();
        labels.push('Carrito de compras abierto');
        hasCartAction = true;
      }
    }

    return { labels, hasCartAction };
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: AssistantChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => !m.isError)
            .map((m) => ({ role: m.role, text: m.text })),
          cartSummary: {
            count: cartItems.reduce((sum, item) => sum + item.quantity, 0),
            subtotal: cartSubtotal,
            items: cartItems.map((item) => ({
              id: item.product.id,
              name: item.product.name,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        }),
      });

      const rawBody = await response.text();
      let data: {
        reply?: string;
        actions?: AssistantAction[];
        recommendedProductIds?: string[];
        error?: string;
      } = {};

      if (rawBody) {
        try {
          data = JSON.parse(rawBody) as typeof data;
        } catch {
          throw new Error(
            'El servicio del asistente no devolvió una respuesta válida. Verificá que el endpoint /api/assistant y la variable GEMINI_API_KEY estén activos.'
          );
        }
      }

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo obtener respuesta del asistente.');
      }

      const actions = Array.isArray(data.actions) ? data.actions : [];
      const { labels, hasCartAction } = executeActions(actions);

      const assistantMsg: AssistantChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'Acá tenés las opciones recomendadas.',
        recommendedProductIds: Array.isArray(data.recommendedProductIds)
          ? data.recommendedProductIds
          : [],
        actionLabels: labels,
        hasCartAction,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorText =
        err instanceof Error
          ? err.message
          : 'Error de conexión con el asistente. Intentá nuevamente.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errorText,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  return (
    <>
      {!isOpen && !hideLauncher && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Abrir asistente de compras con IA"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold tracking-wide shadow-lg border border-white/20 transition-all cursor-pointer rounded-full"
        >
          <Bot className="w-4 h-4 shrink-0" />
          <span>Asistente IA</span>
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Asistente inteligente de compras"
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
          onClick={() => onOpenChange(false)}
        >
          <aside
            className="w-full max-w-md bg-[var(--bg-card)] text-[var(--text-main)] h-full flex flex-col shadow-2xl border-l border-[var(--border-color)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[var(--header-bg)] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold leading-none truncate">
                    Asistente Electro
                  </h2>
                  <p className="text-[11px] text-slate-300 mt-1 truncate">
                    Buscá por presupuesto, specs o acciones directas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    aria-label="Reiniciar conversación"
                    title="Nueva conversación"
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer rounded-[var(--radius-control)]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Cerrar asistente"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer rounded-[var(--radius-control)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="space-y-4 py-2">
                  <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[var(--radius-card)] p-4">
                    <p className="text-sm font-semibold text-[var(--text-main)]">
                      ¡Hola! Soy tu asesor técnico de Electro.
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                      Decime qué estás buscando, cuánto querés gastar o pedime directamente que agregue productos al carrito o te muestre sus especificaciones.
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      Sugerencias rápidas
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--text-main)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-[var(--accent)] rounded-[var(--radius-control)] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <span className="min-w-0 break-words">{prompt}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] bg-[var(--accent)] text-white px-3.5 py-2.5 rounded-[var(--radius-card)] text-sm leading-relaxed break-words">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }

                  const recommendedProducts = (msg.recommendedProductIds || [])
                    .map((id) => productsById.get(id))
                    .filter((p): p is Product => Boolean(p));

                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div
                        className={`w-full max-w-[95%] rounded-[var(--radius-card)] p-3.5 space-y-3 border ${
                          msg.isError
                            ? 'bg-red-500/10 border-red-500/30 text-red-600'
                            : 'bg-[var(--bg-subtle)] border-[var(--border-color)] text-[var(--text-main)]'
                        }`}
                      >
                        <div className="flex items-start gap-2 text-sm leading-relaxed break-words">
                          {msg.isError && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                          <div className="min-w-0 whitespace-pre-line">{msg.text}</div>
                        </div>

                        {msg.actionLabels && msg.actionLabels.length > 0 && (
                          <div className="space-y-1.5 pt-1 border-t border-[var(--border-color)]">
                            {msg.actionLabels.map((label, idx) => (
                              <div
                                key={`${msg.id}-act-${idx}`}
                                className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="min-w-0 break-words">{label}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {recommendedProducts.length > 0 && (
                          <div className="space-y-2 pt-1">
                            {recommendedProducts.map((product) => (
                              <div
                                key={`${msg.id}-${product.id}`}
                                className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-[var(--radius-control)] p-2.5 flex gap-3 items-start"
                              >
                                <div className="w-16 h-16 bg-[var(--bg-stage)] border border-[var(--border-color)] rounded-[var(--radius-control)] shrink-0 overflow-hidden">
                                  <ProductVisual
                                    name={product.name}
                                    category={product.category}
                                    image={product.image}
                                    svgVariant={product.svgVariant}
                                  />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                                    {CATEGORY_LABELS[product.category]} · {product.brand}
                                  </p>
                                  <h3 className="text-xs font-bold text-[var(--text-main)] line-clamp-2 leading-snug mt-0.5">
                                    {product.name}
                                  </h3>
                                  <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                                    <span className="text-sm font-extrabold text-[var(--accent)]">
                                      {formatPrice(product.price)}
                                    </span>
                                    {product.oldPrice && (
                                      <span className="text-[11px] text-[var(--text-subtle)] line-through">
                                        {formatPrice(product.oldPrice)}
                                      </span>
                                    )}
                                  </div>

                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onOpenProductDetails(product)}
                                      className="min-h-[36px] px-2.5 py-1.5 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] inline-flex items-center gap-1 rounded-[var(--radius-control)] transition-colors cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Detalles</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onAddToCart(product, 1)}
                                      className="min-h-[36px] px-2.5 py-1.5 text-[11px] font-bold bg-[var(--btn-dark)] hover:bg-[var(--accent)] text-white inline-flex items-center gap-1 rounded-[var(--radius-control)] transition-colors cursor-pointer"
                                    >
                                      <ShoppingCart className="w-3.5 h-3.5" />
                                      <span>Agregar</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {msg.hasCartAction && (
                          <button
                            type="button"
                            onClick={() => {
                              onOpenChange(false);
                              onOpenCart();
                            }}
                            className="w-full min-h-[40px] px-3 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-[var(--radius-control)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Ver Carrito</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[var(--radius-card)] px-3.5 py-2.5 inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" />
                    <span>Buscando opciones en el catálogo...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 sm:p-4 border-t border-[var(--border-color)] bg-[var(--bg-subtle)] flex items-center gap-2"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Escribí qué estás buscando o tu presupuesto
              </label>
              <input
                ref={inputRef}
                id="assistant-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ej: Tengo $1.000, ¿qué me recomendás?"
                disabled={isLoading}
                className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 text-sm bg-[var(--bg-card)] text-[var(--text-main)] placeholder:text-[var(--text-subtle)] border border-[var(--border-color)] rounded-[var(--radius-control)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                aria-label="Enviar consulta al asistente"
                className="min-w-[44px] min-h-[44px] px-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white rounded-[var(--radius-control)] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
