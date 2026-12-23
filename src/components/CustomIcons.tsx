import type { AccessoryId } from '../types/game';

export function AccessoryOverlay({ id, className = '' }: { id: AccessoryId; className?: string }) {
  if (id === 'ninguno') return null;

  if (id === 'corona') {
    return (
      <svg
        viewBox="0 0 80 48"
        className={`pointer-events-none select-none drop-shadow-sm ${className}`}
        aria-hidden="true"
      >
        <path
          d="M8 40 L12 12 L28 26 L40 6 L52 26 L68 12 L72 40 Z"
          fill="#F6C445"
          stroke="#A66D0D"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="10" r="4" fill="#E05344" stroke="#A66D0D" strokeWidth="2" />
        <circle cx="12" cy="14" r="3.5" fill="#2C7FC0" stroke="#A66D0D" strokeWidth="2" />
        <circle cx="68" cy="14" r="3.5" fill="#2D9361" stroke="#A66D0D" strokeWidth="2" />
        <rect x="8" y="34" width="64" height="7" rx="3.5" fill="#E5A926" stroke="#A66D0D" strokeWidth="2.5" />
      </svg>
    );
  }

  if (id === 'fiesta') {
    return (
      <svg
        viewBox="0 0 72 64"
        className={`pointer-events-none select-none drop-shadow-sm ${className}`}
        aria-hidden="true"
      >
        <path
          d="M36 10 L10 58 Q36 64 62 58 Z"
          fill="#E05344"
          stroke="#8F2E24"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M23 35 Q36 40 49 35" stroke="#F6C445" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M16 48 Q36 53 56 48" stroke="#2C7FC0" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="36" cy="10" r="7" fill="#F6C445" stroke="#8F2E24" strokeWidth="2.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 92 34"
      className={`pointer-events-none select-none drop-shadow-sm ${className}`}
      aria-hidden="true"
    >
      <rect x="4" y="6" width="35" height="22" rx="10" fill="#2C3E50" stroke="#F6C445" strokeWidth="3.5" />
      <rect x="53" y="6" width="35" height="22" rx="10" fill="#2C3E50" stroke="#F6C445" strokeWidth="3.5" />
      <path d="M39 14 Q46 9 53 14" stroke="#F6C445" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M12 12 L22 22" stroke="rgba(255,255,255,0.4)" strokeWidth="3" strokeLinecap="round" />
      <path d="M61 12 L71 22" stroke="rgba(255,255,255,0.4)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function StarGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path
        d="M14 2.5 L17.6 9.8 L25.6 10.9 L19.8 16.5 L21.2 24.4 L14 20.6 L6.8 24.4 L8.2 16.5 L2.4 10.9 L10.4 9.8 Z"
        fill="#F6C445"
        stroke="#B87A0B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstrumentEmblem({
  id,
  color,
  className = 'w-7 h-7',
}: {
  id: string;
  color: string;
  className?: string;
}) {
  if (id === 'xilofono') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <rect x="4" y="9" width="28" height="4" rx="2" fill="#8C5D3B" />
        <rect x="4" y="23" width="28" height="4" rx="2" fill="#8C5D3B" />
        <rect x="6" y="5" width="5" height="26" rx="2.5" fill={color} />
        <rect x="13" y="7" width="5" height="22" rx="2.5" fill="#EB9B1A" />
        <rect x="20" y="9" width="5" height="18" rx="2.5" fill="#2D9361" />
        <rect x="27" y="11" width="4.5" height="14" rx="2.2" fill="#2C7FC0" />
      </svg>
    );
  }
  if (id === 'tambores') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <ellipse cx="18" cy="12" rx="13" ry="5.5" fill="#FFF3D6" stroke="#8C5D3B" strokeWidth="2.5" />
        <path d="M5 12 V24 C5 27.5 10.8 30 18 30 C25.2 30 31 27.5 31 24 V12" fill={color} stroke="#8C5D3B" strokeWidth="2.5" />
        <path d="M6 19 L12 24 L18 19 L24 24 L30 19" stroke="#FFFBF2" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'piano') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <rect x="3" y="8" width="30" height="20" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
        <line x1="13" y1="8" x2="13" y2="28" stroke="#D9CEB8" strokeWidth="2" />
        <line x1="23" y1="8" x2="23" y2="28" stroke="#D9CEB8" strokeWidth="2" />
        <rect x="9.5" y="8" width="6.5" height="12" rx="1.5" fill="#3E2C22" />
        <rect x="20" y="8" width="6.5" height="12" rx="1.5" fill="#3E2C22" />
      </svg>
    );
  }
  if (id === 'guitarra') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M23 13 L30 6" stroke="#7A4F2C" strokeWidth="4" strokeLinecap="round" />
        <circle cx="15" cy="22" r="9.5" fill={color} stroke="#1B5E3E" strokeWidth="2.2" />
        <circle cx="21" cy="15" r="6" fill={color} stroke="#1B5E3E" strokeWidth="2.2" />
        <circle cx="15.5" cy="21" r="3.5" fill="#FFF3D6" stroke="#7A4F2C" strokeWidth="1.8" />
        <line x1="13" y1="24" x2="28" y2="8" stroke="#FFFBF2" strokeWidth="1.5" opacity="0.8" />
      </svg>
    );
  }
  if (id === 'flauta') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <rect x="4" y="14.5" width="28" height="7" rx="3.5" transform="rotate(-35 18 18)" fill={color} stroke="#175259" strokeWidth="2" />
        <circle cx="14" cy="20.8" r="1.4" fill="#FFFBF2" />
        <circle cx="18" cy="18" r="1.4" fill="#FFFBF2" />
        <circle cx="22" cy="15.2" r="1.4" fill="#FFFBF2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <path d="M11 29 V7 C11 5 18 5 20 8 C23 12 29 12 28 19 C27 25 23 29 11 29 Z" fill="#F6C445" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
      <line x1="15" y1="8" x2="15" y2="27" stroke="#FFFBF2" strokeWidth="1.5" />
      <line x1="19" y1="10" x2="19" y2="26" stroke="#FFFBF2" strokeWidth="1.5" />
      <line x1="23" y1="13" x2="23" y2="24" stroke="#FFFBF2" strokeWidth="1.5" />
    </svg>
  );
}

export function BandAnimalAvatar({
  image,
  name,
  className = 'h-full w-full object-cover object-top',
}: {
  id: string;
  image: string;
  name: string;
  className?: string;
}) {
  if (image) {
    return <img src={image} alt={name} referrerPolicy="no-referrer" className={className} />;
  }

  return (
    <div
      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FFF4D6] to-[#F5D6A7] font-display text-lg font-bold text-[#6E4A2E]"
      aria-label={name}
    >
      {name.slice(0, 1)}
    </div>
  );
}
