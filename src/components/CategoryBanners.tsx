import { ArrowUpRight } from 'lucide-react';
import { BannerStyle, CategoryId } from '../types/store';

interface CategoryBannersProps {
  bannerStyle: BannerStyle;
  onSelectCategory: (category: CategoryId) => void;
}

interface BannerItem {
  category: CategoryId;
  kicker: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
}

const BANNERS: BannerItem[] = [
  {
    category: 'laptops',
    kicker: 'Estaciones y Ultrabooks',
    title: 'Laptops Pro',
    subtitle: 'Aluminio anodizado y pantallas 120Hz',
    image: '/src/assets/images/laptop_pro_studio_1796530376282.jpg',
    imageAlt: 'Laptop profesional de aluminio anodizado en estudio',
  },
  {
    category: 'accessories',
    kicker: 'Audio y Escritorio',
    title: 'Estudio & ANC',
    subtitle: 'Auriculares Hi-Res, teclados y SSD NVMe',
    image: '/src/assets/images/headphones_anc_studio_1796530376241.jpg',
    imageAlt: 'Auriculares inalámbricos con cancelación de ruido',
  },
  {
    category: 'cameras',
    kicker: 'Óptica Full-Frame',
    title: 'Cámaras 4K',
    subtitle: 'Sensores BSI y lentes prime f/1.4',
    image: '/src/assets/images/camera_mirrorless_studio_1796530376568.jpg',
    imageAlt: 'Cámara mirrorless profesional con lente 50mm',
  },
];

export function CategoryBanners({ bannerStyle, onSelectCategory }: CategoryBannersProps) {
  return (
    <section aria-label="Categorías destacadas" className="py-4 sm:py-6 bg-[var(--bg-page)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {BANNERS.map((banner) => {
            if (bannerStyle === 'split-editorial') {
              return (
                <button
                  key={banner.category}
                  type="button"
                  onClick={() => onSelectCategory(banner.category)}
                  className="group min-h-[168px] sm:h-48 w-full text-left overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-[var(--accent)] rounded-[var(--radius-card)] grid grid-cols-12 items-stretch transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="col-span-7 sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)] truncate">
                        {banner.kicker}
                      </span>
                      <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-main)] leading-tight mt-1">
                        {banner.title}
                      </h2>
                      <p className="mt-1.5 text-xs text-[var(--text-muted)] leading-snug line-clamp-2">
                        {banner.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                      <span>Explorar</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                  <div className="col-span-5 sm:col-span-6 relative min-h-[168px] h-full bg-[var(--bg-stage)] overflow-hidden">
                    <img
                      src={banner.image}
                      alt={banner.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                </button>
              );
            }

            return (
              <button
                key={banner.category}
                type="button"
                onClick={() => onSelectCategory(banner.category)}
                className="group relative min-h-[184px] sm:h-52 w-full text-left overflow-hidden bg-[var(--bg-stage)] border border-[var(--border-color)] rounded-[var(--radius-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                <img
                  src={banner.image}
                  alt={banner.imageAlt}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                {bannerStyle === 'brand-tint' ? (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(108deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 84%, transparent) 52%, rgba(15, 23, 42, 0.1) 80%, transparent 100%)',
                    }}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-900/65 to-transparent"
                  />
                )}

                <div className="relative z-10 h-full min-h-[184px] flex flex-col justify-between p-5 max-w-[85%] sm:max-w-[76%]">
                  <div>
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-white/85">
                      {banner.kicker}
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight mt-1">
                      {banner.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-white/90 leading-snug">
                      {banner.subtitle}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white group-hover:translate-x-0.5 transition-transform">
                    <span>Explorar</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
