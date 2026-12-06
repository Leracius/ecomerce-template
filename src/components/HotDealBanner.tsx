import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SurfaceMode } from '../types/store';

interface HotDealBannerProps {
  surfaceMode: SurfaceMode;
  onShopHotDeal: () => void;
}

const INITIAL_SECONDS = 2 * 86400 + 10 * 3600 + 34 * 60 + 48;

export function HotDealBanner({ surfaceMode: _surfaceMode, onShopHotDeal }: HotDealBannerProps) {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : INITIAL_SECONDS));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  const timeUnits = [
    { value: pad(days), label: 'Días' },
    { value: pad(hours), label: 'Horas' },
    { value: pad(minutes), label: 'Min' },
    { value: pad(seconds), label: 'Seg' },
  ];

  return (
    <section
      id="hot-deal"
      aria-label="Edición limitada de la semana"
      className="py-8 sm:py-12 bg-[var(--bg-page)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[var(--header-bg)] text-white border border-[var(--border-color)] rounded-[var(--radius-card)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Precision Typography + Live Mono Countdown */}
          <div className="lg:col-span-6 p-5 sm:p-10 lg:p-11 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                Edición Limitada · 30% OFF
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-2.5 text-balance">
                Audio Studio ANC Pro
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
                Cancelación activa híbrida de -45 dB, transductores de berilio y hasta 45 horas de autonomía inalámbrica Hi-Res.
              </p>

              {/* Precision Architectural Countdown */}
              <div className="mt-6 sm:mt-7 grid grid-cols-4 gap-2 sm:gap-3 max-w-sm" aria-live="off">
                {timeUnits.map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-white/5 border border-white/10 rounded-[var(--radius-control)] py-2.5 sm:py-3 px-1.5 text-center"
                  >
                    <span className="block font-mono text-lg sm:text-2xl font-bold text-white tabular-nums leading-none">
                      {unit.value}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-300 mt-1.5 font-semibold">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 sm:mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl sm:text-3xl font-extrabold text-white">$279</span>
                <span className="text-sm text-slate-400 line-through">$399</span>
              </div>

              <button
                type="button"
                onClick={onShopHotDeal}
                className="min-h-[44px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-[var(--radius-control)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer w-full sm:w-auto"
              >
                <span>Ver Especificaciones</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Unobstructed Studio Photography */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-0 bg-slate-900">
            <img
              src="/src/assets/images/headphones_anc_studio_1796530376241.jpg"
              alt="Auriculares Studio ANC Pro Wireless"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
