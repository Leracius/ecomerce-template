import { useEffect } from 'react';
import {
  Palette,
  X,
  Sun,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Check,
  LayoutGrid,
} from 'lucide-react';
import {
  BannerStyle,
  GridDensity,
  ShapeStyle,
  ThemeConfig,
} from '../types/store';
import { DEFAULT_THEME_CONFIG, PALETTE_PRESETS } from '../data/themes';

interface ThemeCustomizerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  config: ThemeConfig;
  onChange: (next: ThemeConfig) => void;
}

export function ThemeCustomizer({
  isOpen,
  onOpenChange,
  config,
  onChange,
}: ThemeCustomizerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onOpenChange]);

  const update = (patch: Partial<ThemeConfig>) => {
    onChange({ ...config, ...patch });
  };

  return (
    <>
      {/* Compact Floating Demo Launcher (Desktop; mobile uses top bar button) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Abrir personalizador de paleta y estilos"
          className="hidden md:inline-flex fixed bottom-4 left-4 z-40 items-center gap-2 px-4 py-2.5 bg-[var(--header-bg)] text-white text-xs font-bold tracking-wide shadow-lg border border-white/15 hover:border-[var(--accent)] transition-all cursor-pointer rounded-full"
        >
          <span
            className="w-3 h-3 rounded-full shrink-0 border border-white/40"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Personalizar Demo</span>
        </button>
      )}

      {/* Slide-Over Customizer Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Personalizador visual de la tienda"
          className="fixed inset-0 z-50 flex justify-start bg-black/45 backdrop-blur-[1px]"
          onClick={() => onOpenChange(false)}
        >
          <aside
            className="w-full max-w-sm bg-[var(--bg-card)] text-[var(--text-main)] h-full flex flex-col shadow-2xl border-r border-[var(--border-color)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[var(--header-bg)] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Palette className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold leading-none truncate">
                    Personalizador de Demo
                  </h2>
                  <p className="text-[11px] text-slate-300 mt-1 truncate">
                    Cambiá colores, formas y layout en vivo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Cerrar personalizador"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer rounded-[var(--radius-control)] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* 1. Paletas de Color */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Paleta de Color
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {config.paletteId === 'custom'
                      ? config.customAccent.toUpperCase()
                      : PALETTE_PRESETS.find((p) => p.id === config.paletteId)?.accent}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {PALETTE_PRESETS.map((preset) => {
                    const selected = config.paletteId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          update({ paletteId: preset.id, customAccent: preset.accent })
                        }
                        className={`flex items-center justify-between p-2.5 border text-left transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-color)] hover:border-[var(--text-muted)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex items-center -space-x-1 shrink-0">
                            <span
                              className="w-5 h-5 rounded-full border border-white/60 shadow-xs"
                              style={{ backgroundColor: preset.accent }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-white/60 shadow-xs"
                              style={{ backgroundColor: preset.headerBg }}
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--text-main)] truncate">
                              {preset.name}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {preset.description}
                            </p>
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />}
                      </button>
                    );
                  })}

                  {/* Custom Hex Picker */}
                  <label
                    className={`flex items-center justify-between gap-2 p-2.5 border transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                      config.paletteId === 'custom'
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-color)] hover:border-[var(--text-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="color"
                        value={config.customAccent}
                        onChange={(e) =>
                          update({ paletteId: 'custom', customAccent: e.target.value })
                        }
                        className="w-7 h-7 p-0 border-0 bg-transparent cursor-pointer rounded shrink-0"
                        aria-label="Elegir color de acento personalizado"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--text-main)]">
                          Color de Marca Propio
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Elegí cualquier tono hexadecimal
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[var(--text-muted)] shrink-0">
                      {config.customAccent.toUpperCase()}
                    </span>
                  </label>
                </div>
              </div>

              {/* 2. Modo de Superficie */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Modo de Superficie
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => update({ surfaceMode: 'light' })}
                    className={`py-2.5 px-3 border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                      config.surfaceMode === 'light'
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--text-muted)]'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span>Claro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ surfaceMode: 'dark' })}
                    className={`py-2.5 px-3 border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                      config.surfaceMode === 'dark'
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--text-muted)]'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span>Oscuro</span>
                  </button>
                </div>
              </div>

              {/* 3. Forma y Bordes */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Forma de Tarjetas y Botones
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'sharp', label: 'Recto' },
                      { id: 'balanced', label: 'Sutil' },
                      { id: 'rounded', label: 'Suave' },
                    ] as { id: ShapeStyle; label: string }[]
                  ).map((shape) => (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => update({ shapeStyle: shape.id })}
                      className={`py-2 px-3 border text-xs font-semibold transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                        config.shapeStyle === shape.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--text-muted)]'
                      }`}
                    >
                      {shape.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Estilo de Banners de Categoría */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Estilo de Banners
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      {
                        id: 'dark-scrim',
                        label: 'Oscuro Minimal',
                        desc: 'Contraste neutro que respeta la foto',
                      },
                      {
                        id: 'brand-tint',
                        label: 'Degradado de Marca',
                        desc: 'Velo diagonal con el color elegido',
                      },
                      {
                        id: 'split-editorial',
                        label: 'Tarjeta Dividida',
                        desc: 'Texto limpio a la izquierda y foto intacta',
                      },
                    ] as { id: BannerStyle; label: string; desc: string }[]
                  ).map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => update({ bannerStyle: style.id })}
                      className={`p-2.5 border text-left transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                        config.bannerStyle === style.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-color)] hover:border-[var(--text-muted)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--text-main)]">
                          {style.label}
                        </span>
                        {config.bannerStyle === style.id && (
                          <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{style.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Densidad de Grilla */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Columnas en Nuevos Productos
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {([3, 4] as GridDensity[]).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => update({ gridColumns: cols })}
                      className={`py-2 px-3 border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer rounded-[var(--radius-control)] ${
                        config.gridColumns === cols
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--text-muted)]'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>{cols} Columnas</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 6. Bloques de la Demo */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Secciones Visibles
                </span>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center justify-between p-2.5 border border-[var(--border-color)] rounded-[var(--radius-control)] cursor-pointer">
                    <span className="font-medium text-[var(--text-main)]">
                      Banners de categoría
                    </span>
                    <input
                      type="checkbox"
                      checked={config.showCategoryBanners}
                      onChange={(e) => update({ showCategoryBanners: e.target.checked })}
                      className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 border border-[var(--border-color)] rounded-[var(--radius-control)] cursor-pointer">
                    <span className="font-medium text-[var(--text-main)]">
                      Oferta semanal con contador
                    </span>
                    <input
                      type="checkbox"
                      checked={config.showHotDeal}
                      onChange={(e) => update({ showHotDeal: e.target.checked })}
                      className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 border border-[var(--border-color)] rounded-[var(--radius-control)] cursor-pointer">
                    <span className="font-medium text-[var(--text-main)]">
                      Columnas comparativas
                    </span>
                    <input
                      type="checkbox"
                      checked={config.showComparisonColumns}
                      onChange={(e) => update({ showComparisonColumns: e.target.checked })}
                      className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Footer Reset */}
            <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => onChange(DEFAULT_THEME_CONFIG)}
                className="w-full min-h-[44px] py-2.5 px-4 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-[var(--radius-control)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer valores</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
