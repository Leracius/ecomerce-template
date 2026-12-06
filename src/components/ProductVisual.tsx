import { useState } from 'react';
import { Laptop, Smartphone, Camera, Headphones } from 'lucide-react';
import { CategoryId, SvgHardwareVariant } from '../types/store';

interface ProductVisualProps {
  name: string;
  category: CategoryId;
  image?: string;
  svgVariant?: SvgHardwareVariant;
  className?: string;
}

function HardwareVectorIllustration({ variant }: { variant?: SvgHardwareVariant }) {
  switch (variant) {
    case 'workstation-laptop':
    case 'ultrabook-silver':
    case 'gaming-laptop': {
      const isSilver = variant === 'ultrabook-silver';
      const isGaming = variant === 'gaming-laptop';
      const bodyFill = isSilver ? '#D8DCE3' : '#1E2028';
      const screenBg = isGaming ? '#131620' : isSilver ? '#263042' : '#171923';
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={`scr-${variant}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={screenBg} />
              <stop offset="100%" stopColor="#0D0F14" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="198" rx="110" ry="12" fill="rgba(15,23,42,0.12)" />
          <rect x="64" y="42" width="192" height="122" rx="8" fill={bodyFill} stroke="#475569" strokeWidth="1.5" />
          <rect x="72" y="50" width="176" height="106" rx="4" fill={`url(#scr-${variant})`} />
          <circle cx="160" cy="103" r="28" fill="none" stroke="var(--accent)" strokeWidth="2" opacity="0.85" />
          <path d="M132 103 L160 75 L188 103 L160 131 Z" fill="var(--accent)" opacity="0.24" />
          <rect x="86" y="138" width="60" height="4" rx="2" fill="rgba(255,255,255,0.22)" />
          <polygon points="52,166 268,166 286,190 34,190" fill={isSilver ? '#C7CDD6' : '#2B2F3A'} stroke="#475569" strokeWidth="1" />
          <polygon points="74,170 246,170 256,180 64,180" fill={isSilver ? '#94A3B8' : '#15171E'} />
          <rect x="134" y="182" width="52" height="6" rx="2" fill={isSilver ? '#B0B8C5' : '#1D2029'} />
        </svg>
      );
    }

    case 'smartphone-dark':
    case 'smartphone-bar':
    case 'smartphone-fold': {
      const isFold = variant === 'smartphone-fold';
      const isBar = variant === 'smartphone-bar';
      const frameColor = isBar ? '#4B5563' : '#181A20';
      if (isFold) {
        return (
          <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
            <ellipse cx="160" cy="204" rx="84" ry="10" fill="rgba(15,23,42,0.12)" />
            <rect x="78" y="38" width="164" height="156" rx="12" fill="#181A20" stroke="#475569" strokeWidth="2" />
            <rect x="86" y="46" width="148" height="140" rx="6" fill="#0F172A" />
            <line x1="160" y1="46" x2="160" y2="186" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            <circle cx="123" cy="116" r="24" fill="var(--accent)" opacity="0.85" />
            <rect x="172" y="72" width="46" height="8" rx="3" fill="rgba(255,255,255,0.28)" />
            <rect x="172" y="88" width="38" height="5" rx="2" fill="rgba(255,255,255,0.15)" />
            <rect x="172" y="102" width="46" height="58" rx="4" fill="rgba(255,255,255,0.08)" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <ellipse cx="160" cy="208" rx="64" ry="9" fill="rgba(15,23,42,0.12)" />
          <rect x="96" y="34" width="76" height="162" rx="12" fill={frameColor} stroke="#64748B" strokeWidth="1.5" />
          <rect x="101" y="40" width="66" height="150" rx="8" fill="#0F172A" />
          <circle cx="134" cy="108" r="20" fill="var(--accent)" opacity="0.75" />
          <rect x="122" y="45" width="24" height="4" rx="2" fill="#1E293B" />
          <rect x="158" y="40" width="74" height="156" rx="12" fill={isBar ? '#374151' : '#272932'} stroke="#64748B" strokeWidth="1.5" />
          {isBar ? (
            <rect x="163" y="58" width="64" height="22" rx="6" fill="#111827" />
          ) : (
            <rect x="166" y="48" width="32" height="36" rx="6" fill="#15171C" />
          )}
          <circle cx="176" cy="69" r="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="195" cy="69" r="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />
        </svg>
      );
    }

    case 'camera-cinema':
    case 'camera-action':
    case 'camera-lens': {
      if (variant === 'camera-lens') {
        return (
          <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
            <ellipse cx="160" cy="200" rx="68" ry="11" fill="rgba(15,23,42,0.12)" />
            <rect x="108" y="50" width="104" height="142" rx="10" fill="#1E2028" stroke="#475569" strokeWidth="1.5" />
            <rect x="108" y="70" width="104" height="24" fill="#111318" />
            <rect x="108" y="138" width="104" height="20" fill="#111318" />
            <line x1="108" y1="104" x2="212" y2="104" stroke="var(--accent)" strokeWidth="2.5" />
            <ellipse cx="160" cy="50" rx="46" ry="10" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
            <ellipse cx="160" cy="50" rx="30" ry="6" fill="var(--accent)" opacity="0.45" />
          </svg>
        );
      }
      if (variant === 'camera-action') {
        return (
          <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
            <ellipse cx="160" cy="192" rx="66" ry="10" fill="rgba(15,23,42,0.12)" />
            <rect x="94" y="64" width="132" height="114" rx="16" fill="#1D1F26" stroke="#475569" strokeWidth="2" />
            <rect x="150" y="88" width="60" height="52" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
            <circle cx="122" cy="108" r="24" fill="#111318" stroke="#64748B" strokeWidth="2" />
            <circle cx="122" cy="108" r="14" fill="#0F172A" stroke="var(--accent)" strokeWidth="1.5" />
            <circle cx="122" cy="108" r="6" fill="var(--accent)" opacity="0.65" />
            <circle cx="182" cy="60" r="6" fill="var(--accent)" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <ellipse cx="160" cy="196" rx="92" ry="11" fill="rgba(15,23,42,0.12)" />
          <rect x="74" y="68" width="172" height="114" rx="12" fill="#1C1E26" stroke="#475569" strokeWidth="1.5" />
          <rect x="136" y="48" width="54" height="22" rx="4" fill="#2A2D38" />
          <circle cx="160" cy="126" r="42" fill="#111318" stroke="#64748B" strokeWidth="2" />
          <circle cx="160" cy="126" r="28" fill="#0F172A" stroke="var(--accent)" strokeWidth="1.5" />
          <circle cx="160" cy="126" r="14" fill="var(--accent)" opacity="0.55" />
          <circle cx="222" cy="86" r="5" fill="var(--accent)" />
        </svg>
      );
    }

    case 'portable-ssd':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <ellipse cx="160" cy="196" rx="74" ry="10" fill="rgba(15,23,42,0.12)" />
          <rect x="98" y="48" width="124" height="138" rx="16" fill="#23262F" stroke="#475569" strokeWidth="2" />
          <rect x="112" y="64" width="96" height="106" rx="8" fill="#181A20" />
          <line x1="126" y1="86" x2="194" y2="86" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="126" y1="100" x2="194" y2="100" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="126" y1="114" x2="194" y2="114" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <rect x="126" y="140" width="38" height="10" rx="2" fill="var(--accent)" />
          <rect x="150" y="186" width="20" height="8" rx="2" fill="#64748B" />
        </svg>
      );

    case 'studio-mic':
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <ellipse cx="160" cy="204" rx="58" ry="9" fill="rgba(15,23,42,0.12)" />
          <rect x="112" y="190" width="96" height="12" rx="6" fill="#1E2028" />
          <path d="M126 116 V154 C126 172 194 172 194 154 V116" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <rect x="156" y="168" width="8" height="24" fill="#334155" />
          <rect x="134" y="46" width="52" height="104" rx="26" fill="#272A34" stroke="#64748B" strokeWidth="1.5" />
          <rect x="134" y="46" width="52" height="58" rx="24" fill="#16181F" />
          <circle cx="160" cy="124" r="6" fill="var(--accent)" />
        </svg>
      );
  }
}

export function ProductVisual({
  name,
  category,
  image,
  svgVariant,
  className = '',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  const CategoryIcon =
    category === 'laptops'
      ? Laptop
      : category === 'smartphones'
        ? Smartphone
        : category === 'cameras'
          ? Camera
          : Headphones;

  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${className}`}
      />
    );
  }

  if (svgVariant) {
    return (
      <div
        className={`w-full h-full bg-[var(--bg-stage)] flex items-center justify-center p-3 transition-transform duration-300 ease-out group-hover:scale-[1.03] ${className}`}
      >
        <HardwareVectorIllustration variant={svgVariant} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-[var(--bg-stage)] flex flex-col items-center justify-center gap-2 text-[var(--text-muted)] p-4 ${className}`}
    >
      <CategoryIcon className="w-12 h-12 stroke-[1.5]" />
      <span className="text-xs font-medium text-center line-clamp-1">{name}</span>
    </div>
  );
}
