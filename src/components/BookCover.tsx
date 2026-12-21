import { useState } from 'react';
import type { EbookCoverConfig } from '../types';

interface BookCoverProps {
  title: string;
  author: string;
  cover: EbookCoverConfig;
  edition?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function GeometricMotif({ motif, color, isLightText }: { motif: EbookCoverConfig['motif']; color: string; isLightText: boolean }) {
  const stroke = isLightText ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.16)';
  switch (motif) {
    case 'orbit':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <circle cx="120" cy="84" r="56" fill="none" stroke={stroke} strokeWidth="1.2" />
          <circle cx="120" cy="84" r="38" fill="none" stroke={color} strokeWidth="1.5" opacity="0.85" />
          <circle cx="120" cy="84" r="20" fill="none" stroke={stroke} strokeWidth="1.2" />
          <ellipse cx="120" cy="84" rx="76" ry="26" fill="none" stroke={stroke} strokeWidth="1" transform="rotate(-18 120 84)" />
          <circle cx="120" cy="84" r="5" fill={color} />
        </svg>
      );
    case 'planes':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <rect x="28" y="34" width="84" height="96" fill={color} opacity="0.9" />
          <rect x="86" y="18" width="72" height="82" fill={isLightText ? '#FFFFFF' : '#172554'} opacity="0.18" />
          <polygon points="104,132 198,28 214,44 120,148" fill={isLightText ? '#F8FAFC' : '#2563EB'} opacity="0.72" />
        </svg>
      );
    case 'waves':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <path d="M0 95 Q60 55 120 88 T240 70 L240 160 L0 160 Z" fill={color} opacity="0.35" />
          <path d="M0 112 Q70 72 140 108 T240 94" fill="none" stroke={color} strokeWidth="2" opacity="0.9" />
          <path d="M0 130 Q80 96 150 124 T240 116" fill="none" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'arches':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <path d="M36 144 A84 84 0 0 1 204 144" fill="none" stroke={color} strokeWidth="2" opacity="0.75" />
          <path d="M62 144 A58 58 0 0 1 178 144" fill={color} opacity="0.18" />
          <path d="M88 144 A32 32 0 0 1 152 144" fill="none" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <pattern id="nbGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke={stroke} strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="240" height="160" fill="url(#nbGrid)" />
          <rect x="48" y="48" width="48" height="48" fill={color} opacity="0.82" />
          <rect x="120" y="72" width="72" height="48" fill={isLightText ? '#FFFFFF' : '#172554'} opacity="0.22" />
        </svg>
      );
    case 'serif':
    default:
      return (
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <line x1="28" y1="38" x2="212" y2="38" stroke={color} strokeWidth="2" />
          <line x1="28" y1="54" x2="176" y2="54" stroke={stroke} strokeWidth="1.4" />
          <circle cx="192" cy="108" r="24" fill="none" stroke={color} strokeWidth="1.8" opacity="0.85" />
          <line x1="28" y1="128" x2="148" y2="128" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
  }
}

export function BookCover({
  title,
  author,
  cover,
  edition,
  size = 'md',
  className = '',
}: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasPhoto = Boolean(cover.imageUrl) && !imgFailed;
  const isLight = cover.textTheme === 'light';

  const titleClasses =
    size === 'sm'
      ? 'text-[11px] leading-tight'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl leading-[1.08]'
        : 'text-lg sm:text-[19px] leading-[1.12]';

  const paddingClasses = size === 'sm' ? 'p-2.5' : size === 'lg' ? 'p-6 sm:p-7' : 'p-4 sm:p-5';
  const authorClasses = size === 'sm' ? 'hidden' : size === 'lg' ? 'text-xs' : 'text-[11px]';

  return (
    <div
      className={`book-jacket aspect-[3/4] w-full rounded-[3px] select-none ${className}`}
      style={{ backgroundColor: cover.bgColor }}
    >
      {hasPhoto ? (
        <img
          src={cover.imageUrl}
          alt={`Cover artwork for ${title} by ${author}`}
          referrerPolicy="no-referrer"
          loading={size === 'lg' ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-bottom"
          style={cover.imageScale ? { transform: `scale(${cover.imageScale})` } : undefined}
        />
      ) : (
        <div className="absolute inset-x-0 bottom-0 h-[56%] p-4">
          <GeometricMotif motif={cover.motif} color={cover.accentColor} isLightText={isLight} />
        </div>
      )}

      {/* Subtle readability scrim behind upper title zone when photography is present */}
      {hasPhoto && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[44%] pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(180deg, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.18) 65%, transparent 100%)'
              : 'linear-gradient(180deg, rgba(248,250,252,0.74) 0%, rgba(248,250,252,0.22) 65%, transparent 100%)',
          }}
        />
      )}

      {/* Editorial Jacket Typography */}
      <div className={`relative z-10 flex h-full flex-col justify-start ${paddingClasses}`}>
        <div>
          {size !== 'sm' && (
            <p
              className={`text-[10px] font-medium tracking-[0.14em] uppercase mb-1 ${
                isLight ? 'text-white/75' : 'text-[#0F172A]/65'
              }`}
            >
              NOTEORBIT
            </p>
          )}
          <h3
            className={`font-display font-semibold tracking-tight ${titleClasses} ${
              isLight ? 'text-white' : 'text-[#0F172A]'
            }`}
          >
            {title}
          </h3>
          {size !== 'sm' && (
            <p
              className={`mt-1 font-medium ${authorClasses} ${
                isLight ? 'text-white/85' : 'text-[#0F172A]/75'
              }`}
            >
              {author}
              {size === 'lg' && edition ? ` · ${edition}` : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
