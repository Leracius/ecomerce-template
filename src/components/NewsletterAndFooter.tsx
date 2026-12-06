import { useState } from 'react';
import { Mail, MapPin, Phone, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { CategoryId } from '../types/store';

export type FooterInfoTopic = 'shipping' | 'warranty' | 'privacy' | 'terms' | 'support';

interface NewsletterAndFooterProps {
  onSelectCategory: (category: CategoryId | 'hot-deal') => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenInfoModal: (topic: FooterInfoTopic) => void;
}

export function NewsletterAndFooter({
  onSelectCategory,
  onOpenCart,
  onOpenWishlist,
  onOpenInfoModal,
}: NewsletterAndFooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setStatus('error');
      setMessage('Por favor ingresá un correo electrónico válido.');
      return;
    }
    setStatus('success');
    setMessage(`¡Suscripción confirmada para ${cleaned}!`);
    setEmail('');
  };

  return (
    <>
      {/* Clean Modern Newsletter Block */}
      <section
        aria-label="Suscripción al newsletter"
        className="py-12 sm:py-14 bg-[var(--bg-page)] border-t border-[var(--border-color)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-[var(--radius-card)] p-5 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
                Novedades de Hardware
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
                Suscribite para lanzamientos y stock limitado
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Recibí avisos de nuevos ingresos y beneficios exclusivos sin spam.
              </p>
            </div>

            <div className="w-full max-w-md min-w-0">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col sm:flex-row items-stretch border border-[var(--border-color)] rounded-[var(--radius-control)] overflow-hidden divide-y sm:divide-y-0 divide-[var(--border-color)] focus-within:border-[var(--accent)] bg-[var(--bg-card)]"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Correo electrónico
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="tu@correo.com"
                  className="flex-1 min-w-0 min-h-[44px] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-subtle)] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold px-5 py-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Suscribirme</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>

              {status === 'error' && (
                <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-red-500 break-words min-w-0">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{message}</span>
                </p>
              )}
              {status === 'success' && (
                <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-emerald-600 break-words min-w-0">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span className="break-all sm:break-words">{message}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Dark Footer */}
      <footer className="bg-[var(--topbar-bg)] text-slate-300 border-t border-white/10">
        <div className="bg-[var(--header-bg)] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            <div>
              <div className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-white mb-3">
                <span className="w-2.5 h-2.5 rounded-xs bg-[var(--accent)] inline-block" />
                <span>Electro</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                Hardware seleccionado, estaciones portátiles, fotografía profesional y audio de referencia con garantía oficial.
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span className="min-w-0">Av. Corrientes 1450, CABA</span>
                </li>
                <li className="flex items-center gap-2 min-w-0">
                  <Phone className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span className="tabular-nums min-w-0">+54 11 4820-9100</span>
                </li>
                <li className="flex items-center gap-2 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span className="break-all min-w-0">ventas@electrotech.com.ar</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                Categorías
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('hot-deal')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Edición Limitada -30%
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('laptops')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Laptops
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('smartphones')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Smartphones
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('cameras')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Cámaras
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('accessories')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Accesorios
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                Información
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('shipping')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Envíos y Entregas
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('warranty')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Garantía Oficial
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('privacy')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Política de Privacidad
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('terms')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Términos y Condiciones
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                Servicio
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Ver Carrito
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenWishlist}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Lista de Favoritos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('support')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Soporte Técnico
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('shipping')}
                    className="inline-flex items-center py-1.5 text-left hover:text-white transition-colors cursor-pointer"
                  >
                    Devoluciones
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-[var(--topbar-bg)] py-5 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              © 2026 Electro Hardware Store. Todos los derechos reservados.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Medios de pago aceptados">
              {['VISA', 'MASTERCARD', 'AMEX', 'TRANSFERENCIA', 'MERCADO PAGO'].map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 text-[10px] font-semibold tracking-wider text-slate-300 rounded-[var(--radius-control)]"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
