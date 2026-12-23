import { Maximize2, Minimize2 } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { BAND_MEMBERS, NOTES } from '../data/gameData';

interface RealInstrumentProps {
  activeKey: number | null;
  targetNoteIndex: number | null;
  onPlay: (noteIdx: number) => void;
}

/* Cohesive semi-realistic animated animal portraits for Piano Animal keys */
function CuteAnimalFace({ index }: { index: number }) {
  const member = BAND_MEMBERS[index % BAND_MEMBERS.length];
  return (
    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-white shadow-sm ring-1 ring-[#D9C7A9] sm:h-11 sm:w-11">
      <img
        src={member.image}
        alt={member.name}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}

/* 1. XILÓFONO: Classic rainbow wooden bars on rails with bouncing wooden mallet */
export function XylophoneBoard({ activeKey, targetNoteIndex, onPlay }: RealInstrumentProps) {
  const heights = ['h-60 sm:h-72', 'h-56 sm:h-[268px]', 'h-52 sm:h-[248px]', 'h-48 sm:h-[228px]', 'h-44 sm:h-[210px]', 'h-40 sm:h-[192px]', 'h-36 sm:h-[176px]', 'h-32 sm:h-[160px]'];

  return (
    <div className="relative mx-auto w-full py-4">
      {/* Wooden horizontal base rails */}
      <div className="pointer-events-none absolute inset-x-3 top-1/3 z-0 h-5 rounded-full border-2 border-[#7A512D] bg-gradient-to-b from-[#C78F5A] to-[#A66F3E] shadow-sm" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-3 bottom-1/3 z-0 h-5 rounded-full border-2 border-[#7A512D] bg-gradient-to-b from-[#C78F5A] to-[#A66F3E] shadow-sm" aria-hidden="true" />

      <div className="relative z-10 grid grid-cols-4 items-center gap-3 sm:grid-cols-8 sm:gap-3.5">
        {NOTES.map((note, idx) => {
          const isPressed = activeKey === idx;
          const isTarget = targetNoteIndex === idx;
          return (
            <button
              key={note.id}
              type="button"
              onPointerDown={() => onPlay(idx)}
              className={`relative flex flex-col items-center justify-between rounded-full border-[3px] py-4 text-white transition-transform select-none ${heights[idx]} ${
                isPressed ? 'animate-key-pop' : 'hover:-translate-y-1'
              } ${isTarget ? 'animate-target-pulse ring-4 ring-[#FFDE59] ring-offset-2 ring-offset-[#FFF7E6]' : ''}`}
              style={{
                background: `linear-gradient(180deg, ${note.color} 0%, ${note.darkColor} 100%)`,
                borderColor: '#FFFFFF',
                boxShadow: isPressed ? `0 3px 0 ${note.darkColor}` : `0 8px 0 ${note.darkColor}`,
              }}
            >
              {/* Top golden screw peg */}
              <span className="h-4 w-4 rounded-full border-2 border-[#B87A0B] bg-[#FFE066] shadow-inner" aria-hidden="true" />

              <div className="flex flex-col items-center">
                <span className="font-display text-xl font-bold sm:text-2xl">{note.label}</span>
                <span className="text-xs font-bold opacity-90">{note.keyHint}</span>
              </div>

              {/* Bottom golden screw peg */}
              <span className="h-4 w-4 rounded-full border-2 border-[#B87A0B] bg-[#FFE066] shadow-inner" aria-hidden="true" />

              {/* Animated wooden mallet strike when played */}
              {isPressed && (
                <svg
                  viewBox="0 0 40 70"
                  className="animate-mallet-strike pointer-events-none absolute -top-8 left-1/2 z-30 h-16 w-10 -translate-x-1/2 origin-bottom"
                  aria-hidden="true"
                >
                  <line x1="20" y1="18" x2="20" y2="66" stroke="#A66F3E" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="20" cy="14" r="11" fill="#F25C54" stroke="#FFFBF2" strokeWidth="3" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 2. TAMBORES: Real cute woodland drum kit with distinct drum/percussion shapes */
export function DrumKitBoard({ activeKey, targetNoteIndex, onPlay }: RealInstrumentProps) {
  const renderInstrumentBtn = (idx: number, sizeClass: string, shapeNode: React.ReactNode) => {
    const note = NOTES[idx];
    const isPressed = activeKey === idx;
    const isTarget = targetNoteIndex === idx;
    return (
      <button
        key={note.id}
        type="button"
        onPointerDown={() => onPlay(idx)}
        className={`group relative flex flex-col items-center justify-center gap-1.5 transition-transform select-none ${sizeClass} ${
          isPressed ? 'animate-drum-thump' : 'hover:scale-105'
        } ${isTarget ? 'animate-target-pulse rounded-full ring-4 ring-[#FFDE59] ring-offset-4 ring-offset-[#FFF7E6]' : ''}`}
      >
        {shapeNode}
        <span
          className="rounded-xl px-2.5 py-0.5 font-display text-sm font-bold text-white shadow-xs"
          style={{ backgroundColor: note.darkColor }}
        >
          {note.drumLabel} · {note.keyHint}
        </span>
      </button>
    );
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 py-2">
      {/* Top Row: Cymbal, Twin Bongos, Maraca, Sonaja */}
      <div className="grid w-full grid-cols-2 items-end justify-items-center gap-4 sm:grid-cols-4">
        {/* Platillo dorado */}
        {renderInstrumentBtn(
          7,
          'w-32 sm:w-36',
          <svg viewBox="0 0 120 88" className="h-24 w-28 drop-shadow-md sm:h-28 sm:w-32">
            <line x1="60" y1="36" x2="60" y2="82" stroke="#7A5B44" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="60" cy="34" rx="52" ry="18" fill="#FFD14D" stroke="#C78A0D" strokeWidth="4" />
            <ellipse cx="60" cy="31" rx="34" ry="10" fill="#FFE68C" opacity="0.7" />
            <ellipse cx="60" cy="27" rx="14" ry="6" fill="#C78A0D" />
            <circle cx="60" cy="25" r="4" fill="#FFFBF2" />
          </svg>
        )}

        {/* Bongo */}
        {renderInstrumentBtn(
          1,
          'w-32 sm:w-36',
          <svg viewBox="0 0 120 96" className="h-24 w-28 drop-shadow-md sm:h-28 sm:w-32">
            <path d="M18 34 L26 82 C28 90 92 90 94 82 L102 34 Z" fill="#FF9A44" stroke="#B55A10" strokeWidth="4" />
            <path d="M22 56 L40 68 L60 54 L80 68 L98 56" fill="none" stroke="#FFF4DF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="60" cy="34" rx="42" ry="16" fill="#FFF7E6" stroke="#B55A10" strokeWidth="4" />
            <circle cx="46" cy="35" r="3" fill="#4B3224" />
            <circle cx="74" cy="35" r="3" fill="#4B3224" />
            <path d="M52 40 Q60 45 68 40" fill="none" stroke="#4B3224" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}

        {/* Tambor */}
        {renderInstrumentBtn(
          4,
          'w-32 sm:w-36',
          <svg viewBox="0 0 120 96" className="h-24 w-28 drop-shadow-md sm:h-28 sm:w-32">
            <path d="M16 32 L18 76 C18 88 102 88 102 76 L104 32 Z" fill="#39B8C2" stroke="#186D75" strokeWidth="4" />
            <line x1="36" y1="44" x2="36" y2="82" stroke="#FFFBF2" strokeWidth="3.5" opacity="0.6" />
            <line x1="60" y1="47" x2="60" y2="85" stroke="#FFFBF2" strokeWidth="3.5" opacity="0.6" />
            <line x1="84" y1="44" x2="84" y2="82" stroke="#FFFBF2" strokeWidth="3.5" opacity="0.6" />
            <ellipse cx="60" cy="32" rx="44" ry="16" fill="#FFF7E6" stroke="#186D75" strokeWidth="4" />
            <circle cx="48" cy="32" r="2.8" fill="#4B3224" />
            <circle cx="72" cy="32" r="2.8" fill="#4B3224" />
          </svg>
        )}

        {/* Pandereta */}
        {renderInstrumentBtn(
          3,
          'w-32 sm:w-36',
          <svg viewBox="0 0 110 100" className="h-24 w-28 drop-shadow-md sm:h-28 sm:w-32">
            <circle cx="55" cy="50" r="39" fill="#FFF4DF" stroke="#45C47B" strokeWidth="10" />
            <circle cx="55" cy="50" r="39" fill="none" stroke="#1D7A43" strokeWidth="3" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={55 + 39 * Math.cos((deg * Math.PI) / 180)}
                cy={50 + 39 * Math.sin((deg * Math.PI) / 180)}
                r="6.5"
                fill="#FFD14D"
                stroke="#B87A0B"
                strokeWidth="2.5"
              />
            ))}
            <circle cx="44" cy="48" r="3" fill="#4B3224" />
            <circle cx="66" cy="48" r="3" fill="#4B3224" />
            <path d="M46 57 Q55 64 64 57" fill="none" stroke="#4B3224" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        )}
      </div>

      {/* Bottom Row: Maraca, Big Smiling Bombo, Caja, Sonaja */}
      <div className="grid w-full grid-cols-2 items-center justify-items-center gap-4 sm:grid-cols-4">
        {/* Maraca */}
        {renderInstrumentBtn(
          2,
          'w-32 sm:w-36',
          <svg viewBox="0 0 100 100" className="h-24 w-24 drop-shadow-md sm:h-28 sm:w-28">
            <rect x="44" y="54" width="12" height="38" rx="6" fill="#A66F3E" stroke="#694222" strokeWidth="3" transform="rotate(20 50 70)" />
            <ellipse cx="55" cy="36" rx="25" ry="28" fill="#FFC43D" stroke="#B57B0B" strokeWidth="4" transform="rotate(20 55 36)" />
            <path d="M32 34 Q56 44 79 34" fill="none" stroke="#F25C54" strokeWidth="6" strokeLinecap="round" />
            <circle cx="48" cy="24" r="3.5" fill="#45C47B" />
            <circle cx="62" cy="22" r="3.5" fill="#4DA6F0" />
            <circle cx="56" cy="48" r="3.5" fill="#F272A8" />
          </svg>
        )}

        {/* BIG BOMBO */}
        {renderInstrumentBtn(
          0,
          'col-span-2 sm:col-span-1 w-40 sm:w-44',
          <svg viewBox="0 0 140 130" className="h-32 w-36 drop-shadow-lg sm:h-36 sm:w-40">
            <circle cx="70" cy="65" r="56" fill="#FF6B6B" stroke="#B83333" strokeWidth="6" />
            <circle cx="70" cy="65" r="45" fill="#FFFBF2" stroke="#FFD14D" strokeWidth="5" />
            <circle cx="52" cy="58" r="5.5" fill="#4B3224" />
            <circle cx="88" cy="58" r="5.5" fill="#4B3224" />
            <circle cx="42" cy="68" r="5" fill="#FF9EB0" opacity="0.7" />
            <circle cx="98" cy="68" r="5" fill="#FF9EB0" opacity="0.7" />
            <path d="M56 76 Q70 90 84 76" fill="none" stroke="#4B3224" strokeWidth="4" strokeLinecap="round" />
          </svg>
        )}

        {/* Caja */}
        {renderInstrumentBtn(
          5,
          'w-32 sm:w-36',
          <svg viewBox="0 0 120 92" className="h-24 w-28 drop-shadow-md sm:h-28 sm:w-32">
            <rect x="14" y="30" width="92" height="44" rx="10" fill="#4DA6F0" stroke="#1E629E" strokeWidth="4" />
            <ellipse cx="60" cy="30" rx="46" ry="15" fill="#FFFBF2" stroke="#1E629E" strokeWidth="4" />
            <circle cx="30" cy="52" r="4" fill="#FFE066" />
            <circle cx="60" cy="52" r="4" fill="#FFE066" />
            <circle cx="90" cy="52" r="4" fill="#FFE066" />
          </svg>
        )}

        {/* Sonaja */}
        {renderInstrumentBtn(
          6,
          'w-32 sm:w-36',
          <svg viewBox="0 0 110 100" className="h-24 w-28 drop-shadow-md sm:h-28 sm:w-32">
            <path d="M22 44 A34 34 0 0 1 88 44" fill="none" stroke="#A377E0" strokeWidth="14" strokeLinecap="round" />
            <circle cx="28" cy="62" r="10" fill="#FFD14D" stroke="#A6740C" strokeWidth="3" />
            <circle cx="55" cy="70" r="11" fill="#FFD14D" stroke="#A6740C" strokeWidth="3" />
            <circle cx="82" cy="62" r="10" fill="#FFD14D" stroke="#A6740C" strokeWidth="3" />
            <circle cx="42" cy="24" r="3" fill="#FFFBF2" />
            <circle cx="68" cy="24" r="3" fill="#FFFBF2" />
          </svg>
        )}
      </div>
    </div>
  );
}

/* 3. PIANO ANIMAL: Full-width roomy horizontal wooden toy piano with real playable white & black keys */
const BLACK_KEYS: { afterIndex: number; label: string; freq: number }[] = [
  { afterIndex: 0, label: 'Do#', freq: 277.18 },
  { afterIndex: 1, label: 'Re#', freq: 311.13 },
  { afterIndex: 3, label: 'Fa#', freq: 369.99 },
  { afterIndex: 4, label: 'Sol#', freq: 415.3 },
  { afterIndex: 5, label: 'La#', freq: 466.16 },
];

export function AnimalPianoBoard({ activeKey, targetNoteIndex, onPlay }: RealInstrumentProps) {
  const [fullscreen, setFullscreen] = useState(false);

  const playBlackKey = (freq: number, idx: number, e: React.PointerEvent) => {
    e.stopPropagation();
    soundEngine.playNote('piano', freq, idx, 0.4);
  };

  const pianoInner = (
    <div
      className={`mx-auto flex w-full flex-col overflow-hidden border-[6px] border-[#8A5631] bg-gradient-to-b from-[#B97B47] via-[#9C6133] to-[#7D4B26] shadow-[0_12px_0_#5C351A] ${
        fullscreen
          ? 'fixed inset-0 z-50 h-[100dvh] rounded-none border-4 p-2 sm:p-5'
          : 'rounded-[2rem] p-2.5 sm:p-5'
      }`}
      style={
        fullscreen
          ? {
              paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
              paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
              paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
            }
          : undefined
      }
    >
      {/* Classic Piano Fallboard Header + Fullscreen Horizontal Mode */}
      <div className="mb-2 flex items-center justify-between gap-3 rounded-2xl bg-[#5E361B]/80 px-4 py-2.5 text-[#FFF7E6]">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#FF6B6B]" />
            <span className="h-3 w-3 rounded-full bg-[#FFC43D]" />
            <span className="h-3 w-3 rounded-full bg-[#45C47B]" />
          </div>
          <span className="font-display text-base font-bold sm:text-lg">
            Piano Musical del Bosque
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            setFullscreen((prev) => !prev);
          }}
          className="flex items-center gap-1.5 rounded-xl border-2 border-[#FFF3D6] bg-[#FFFDF7] px-3 py-1.5 font-display text-xs font-bold text-[#4B3224] whitespace-nowrap shrink-0 transition-transform hover:scale-105 sm:text-sm"
        >
          {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          <span>{fullscreen ? 'Salir' : 'Pantalla completa'}</span>
        </button>
      </div>

      {/* Classic Velvet-Red Felt Strip just like a real grand piano */}
      <div className="h-2.5 w-full rounded-t-lg bg-gradient-to-r from-[#8F2828] via-[#C23B3B] to-[#8F2828] shadow-inner" aria-hidden="true" />

      {/* FIXED FULL-WIDTH KEYBOARD (ZERO HORIZONTAL SCROLLING!) */}
      <div className={`relative w-full rounded-b-2xl bg-[#2E1C13] p-1.5 sm:p-2 ${fullscreen ? 'flex-1' : ''}`}>
        <div className={`grid grid-cols-8 gap-1 sm:gap-1.5 ${fullscreen ? 'h-full' : ''}`}>
          {NOTES.map((note, idx) => {
            const isPressed = activeKey === idx;
            const isTarget = targetNoteIndex === idx;
            return (
              <button
                key={note.id}
                type="button"
                onPointerDown={() => onPlay(idx)}
                className={`relative flex flex-col items-center justify-end gap-1.5 overflow-hidden rounded-b-[1.35rem] rounded-t-sm border-2 border-[#E3D4BC] px-0.5 pb-3 transition-transform select-none sm:gap-2 sm:pb-5 ${
                  fullscreen ? 'h-full pt-28 sm:pt-36' : 'h-64 pt-24 sm:h-80 sm:pt-32'
                } ${
                  isPressed ? 'translate-y-1.5 brightness-95' : 'hover:brightness-[1.03]'
                } ${isTarget ? 'animate-target-pulse z-10 ring-4 ring-[#FFDE59]' : ''}`}
                style={{
                  background: isPressed
                    ? 'linear-gradient(180deg, #FFF0C4 0%, #FFE4A3 100%)'
                    : 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF8 62%, #F5EBD8 100%)',
                  boxShadow: isPressed ? '0 2px 0 #C9B796' : '0 8px 0 #C9B796',
                }}
              >
                {/* Delicate glossy sheen along top of each ivory key */}
                <span className="pointer-events-none absolute inset-x-1 top-1 h-16 rounded-sm bg-white/60" aria-hidden="true" />

                <div className="hidden sm:block">
                  <CuteAnimalFace index={idx} />
                </div>

                {/* Soft colored ribbon gem matching the musical note */}
                <span
                  className="flex h-8 w-full max-w-[3.2rem] items-center justify-center rounded-xl font-display text-xs font-bold text-white shadow-xs sm:h-10 sm:text-lg"
                  style={{ backgroundColor: note.color }}
                >
                  {note.label}
                </span>

                <span className="text-[10px] font-bold text-[#6E5444] sm:text-xs">
                  {note.animalLabel}
                </span>

                {/* Pretty pastel stripe along bottom edge of each key */}
                <span
                  className="absolute inset-x-0 bottom-0 h-2.5"
                  style={{ backgroundColor: note.color }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Fixed proportional glossy ebony black keys (ALL playable!) */}
        <div className="pointer-events-none absolute inset-x-1.5 top-1.5 grid h-[44%] grid-cols-8 sm:inset-x-2 sm:top-2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
            const blackKey = BLACK_KEYS.find((bk) => bk.afterIndex === idx);
            return (
              <div key={idx} className="relative">
                {blackKey && (
                  <button
                    type="button"
                    onPointerDown={(e) => playBlackKey(blackKey.freq, idx, e)}
                    aria-label={`Tecla negra ${blackKey.label}`}
                    className="pointer-events-auto absolute right-[-28%] top-0 z-20 flex h-full w-[56%] items-end justify-center rounded-b-xl border-2 border-[#140D09] bg-gradient-to-b from-[#664A3D] via-[#3B2820] to-[#1F140F] pb-2 text-[9px] font-bold text-[#FFE8B6] shadow-[0_6px_0_#140D09] transition-transform hover:brightness-115 active:translate-y-1.5 active:shadow-[0_2px_0_#140D09] sm:right-[-26%] sm:w-[52%] sm:text-[11px]"
                  >
                    <span className="hidden sm:inline">{blackKey.label}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-2.5 text-center font-display text-xs font-semibold text-[#FFF7E6] sm:text-sm">
        Todas las teclas quedan fijas en la pantalla. Pulsa “Pantalla completa” para tocar aún más grande en horizontal.
      </p>
    </div>
  );

  return pianoInner;
}

/* 4. GUITARRA: Real adorable horizontal acoustic wooden guitar with 8 vibrating/strummable strings */
export function GuitarBoard({ activeKey, targetNoteIndex, onPlay }: RealInstrumentProps) {
  const handleStrumEnter = (idx: number, e: React.PointerEvent) => {
    if (e.buttons === 1) {
      onPlay(idx);
    }
  };

  return (
    <div className="mx-auto w-full py-2">
      <div className="relative overflow-hidden rounded-[3rem] border-[6px] border-[#965A2A] bg-gradient-to-r from-[#E6AA68] via-[#F2BE7E] to-[#DF9E5B] px-4 py-6 shadow-[0_12px_0_#75431C] sm:px-8 sm:py-8">
        {/* Decorative Wooden Body Curves & Floral Rosette Soundhole */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full border-[12px] border-[#A86631] bg-[#4A2C1B] shadow-inner sm:h-72 sm:w-72"
          aria-hidden="true"
        >
          <div className="absolute inset-2 rounded-full border-4 border-dashed border-[#FFD14D]/75" />
        </div>

        {/* Wooden Bridge on Left */}
        <div
          className="pointer-events-none absolute bottom-6 left-4 top-6 w-5 rounded-xl border-2 border-[#59351C] bg-[#7A4A28] shadow-md sm:left-8 sm:w-7"
          aria-hidden="true"
        />

        {/* Subtle Fret Lines */}
        <div className="pointer-events-none absolute inset-y-6 left-[18%] right-[10%] flex justify-between" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((f) => (
            <div key={f} className="h-full w-1 rounded-full bg-[#FFF7E6]/35" />
          ))}
        </div>

        {/* 8 Real Horizontal Guitar Strings (Pluck or Drag/Strum!) */}
        <div className="relative z-10 flex flex-col gap-3 sm:gap-3.5">
          {NOTES.map((note, idx) => {
            const isPlucked = activeKey === idx;
            const isTarget = targetNoteIndex === idx;
            const thickness = 9 - idx * 0.6; // thicker bass strings at top, thinner treble below
            return (
              <button
                key={note.id}
                type="button"
                onPointerDown={() => onPlay(idx)}
                onPointerEnter={(e) => handleStrumEnter(idx, e)}
                className={`group relative flex h-10 w-full items-center justify-between rounded-xl px-2 transition-colors select-none sm:h-11 ${
                  isTarget ? 'animate-target-pulse bg-[#FFDE59]/35 ring-2 ring-[#FFDE59]' : 'hover:bg-white/15'
                }`}
              >
                {/* Left color tuning peg dot */}
                <span
                  className="z-20 flex h-8 w-14 shrink-0 items-center justify-center rounded-full border-2 border-white font-display text-sm font-bold text-white shadow-sm sm:h-9 sm:w-16 sm:text-base"
                  style={{ backgroundColor: note.color }}
                >
                  {note.label}
                </span>

                {/* Actual vibrating horizontal string! */}
                <span
                  className={`mx-2 flex-1 rounded-full transition-colors ${isPlucked ? 'animate-string-twang-h' : ''}`}
                  style={{
                    height: `${thickness}px`,
                    backgroundColor: isPlucked ? '#FFDE59' : '#FFF7E6',
                    boxShadow: isPlucked
                      ? `0 0 12px ${note.color}, 0 2px 0 rgba(75,50,36,0.45)`
                      : '0 2px 0 rgba(75,50,36,0.45)',
                  }}
                />

                {/* Right tuning knob */}
                <span
                  className="z-20 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#7A4A28] text-xs font-bold text-white shadow-sm"
                >
                  {note.keyHint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real Acoustic Guitar Open-Chord Strum Row */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <span className="font-display text-sm font-bold text-[#6E5444]">Rasguear acordes:</span>
        {['Do', 'Rem', 'Mim', 'Fa', 'Sol', 'Lam'].map((chordName, cIdx) => (
          <button
            key={chordName}
            type="button"
            onPointerDown={() => soundEngine.playGuitarChord(cIdx, 0.34)}
            className="min-h-11 rounded-2xl border-2 border-white px-4 py-2 font-display text-sm font-bold text-white shadow-[0_4px_0_rgba(75,50,36,0.28)] transition-transform hover:-translate-y-0.5 active:translate-y-1"
            style={{ backgroundColor: NOTES[cIdx].color }}
          >
            {chordName}
          </button>
        ))}
      </div>

      <p className="mt-3 text-center text-sm font-bold text-[#6E5444]">
        ¡Toca o desliza sobre las cuerdas, o pulsa un acorde para escuchar una guitarra real!
      </p>
    </div>
  );
}

/* 5. FLAUTA MÁGICA: Cute horizontal recorder flute with 8 glowing finger holes & air puffs */
export function FluteBoard({ activeKey, targetNoteIndex, onPlay }: RealInstrumentProps) {
  return (
    <div className="mx-auto max-w-4xl py-8">
      <div className="relative flex flex-col items-center gap-4 sm:flex-row sm:gap-0">
        {/* Cute Flute Mouthpiece */}
        <div
          className="hidden h-20 w-24 shrink-0 items-center justify-end rounded-l-[2.5rem] border-y-[5px] border-l-[5px] border-[#1D6B73] bg-gradient-to-b from-[#66D4DC] via-[#3BB5C0] to-[#268B94] pr-3 shadow-[0_8px_0_#1A5B61] sm:flex"
          aria-hidden="true"
        >
          <div className="h-8 w-5 rounded-md bg-[#164F54]" />
        </div>

        {/* Main Wooden/Turquoise Flute Body with 8 REAL Finger Holes */}
        <div className="relative grid w-full grid-cols-4 items-center gap-2.5 rounded-3xl border-[5px] border-[#1D6B73] bg-gradient-to-b from-[#6EDBE3] via-[#3CBAC4] to-[#258E96] px-3 py-5 shadow-[0_10px_0_#1A5B61] sm:grid-cols-8 sm:gap-2 sm:px-5 lg:rounded-l-none lg:rounded-r-full lg:py-5">
          {/* Decorative Golden Rings */}
          <span className="pointer-events-none absolute bottom-0 left-0 top-0 hidden w-2.5 bg-gradient-to-b from-[#FFE066] to-[#D4970D] lg:block" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-0 right-10 top-0 hidden w-2.5 bg-gradient-to-b from-[#FFE066] to-[#D4970D] lg:block" aria-hidden="true" />

          {NOTES.map((note, idx) => {
            const isActive = activeKey === idx;
            const isTarget = targetNoteIndex === idx;
            return (
              <div key={note.id} className="relative flex flex-col items-center gap-1.5">
                {/* Floating puff of wind when played */}
                {isActive && (
                  <span
                    className="animate-flute-puff pointer-events-none absolute -top-6 h-8 w-8 rounded-full bg-white/85"
                    aria-hidden="true"
                  />
                )}

                <button
                  type="button"
                  onPointerDown={() => onPlay(idx)}
                  className={`flex h-13 w-13 flex-col items-center justify-center rounded-full border-4 transition-transform select-none sm:h-12 sm:w-12 md:h-14 md:w-14 lg:h-[62px] lg:w-[62px] ${
                    isActive ? 'scale-95 border-[#FFDE59]' : 'border-[#FFFBF2] hover:scale-105'
                  } ${isTarget ? 'animate-target-pulse ring-4 ring-[#FFDE59] ring-offset-2 ring-offset-[#3CBAC4]' : ''}`}
                  style={{
                    backgroundColor: isActive ? note.color : '#174E54',
                    boxShadow: isActive ? `0 0 18px ${note.color}` : 'inset 0 6px 10px rgba(0,0,0,0.45)',
                  }}
                >
                  <span className="font-display text-base font-bold text-white">{note.label}</span>
                  <span className="text-[10px] font-bold text-white/85">{note.keyHint}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-5 text-center text-sm font-bold text-[#6E5444]">
        Toca cada agujerito de la flauta mágica para lanzar notas por el aire.
      </p>
    </div>
  );
}

/* 6. ARPA ESTELAR: Real dreamy golden curved harp with 8 vertical shimmering strings */
export function HarpBoard({ activeKey, targetNoteIndex, onPlay }: RealInstrumentProps) {
  const stringHeights = ['h-68 sm:h-72', 'h-64 sm:h-[268px]', 'h-60 sm:h-[250px]', 'h-56 sm:h-[234px]', 'h-52 sm:h-[218px]', 'h-48 sm:h-[202px]', 'h-44 sm:h-[186px]', 'h-40 sm:h-[170px]'];

  const handleStrumEnter = (idx: number, e: React.PointerEvent) => {
    if (e.buttons === 1) {
      onPlay(idx);
    }
  };

  return (
    <div className="mx-auto w-full py-2">
      <div className="relative overflow-hidden rounded-[2.5rem] border-[6px] border-[#C98E14] bg-gradient-to-b from-[#3A3566] via-[#534B8A] to-[#6E60A8] px-4 pb-6 pt-8 shadow-[0_12px_0_#9A6A09] sm:px-8">
        {/* Decorative tiny stars in starry harp backdrop */}
        <svg viewBox="0 0 600 220" className="pointer-events-none absolute inset-0 h-full w-full opacity-60" aria-hidden="true">
          <circle cx="48" cy="34" r="3" fill="#FFF2A6" />
          <circle cx="155" cy="22" r="2.5" fill="#FFFFFF" />
          <circle cx="290" cy="40" r="3.5" fill="#FFF2A6" />
          <circle cx="440" cy="28" r="2.5" fill="#FFFFFF" />
          <circle cx="555" cy="50" r="3" fill="#FFF2A6" />
          <circle cx="510" cy="145" r="2.5" fill="#FFFFFF" />
        </svg>

        {/* Golden Curved Top Arch */}
        <div
          className="pointer-events-none mx-auto mb-2 h-6 w-full rounded-t-full border-4 border-[#B37C0B] bg-gradient-to-r from-[#FFE580] via-[#FFD042] to-[#F5B01B] shadow-md"
          aria-hidden="true"
        />

        {/* 8 Real Vertical Shimmering Harp Strings */}
        <div className="relative z-10 grid grid-cols-8 items-end justify-items-center gap-1 sm:gap-3">
          {NOTES.map((note, idx) => {
            const isPlucked = activeKey === idx;
            const isTarget = targetNoteIndex === idx;
            return (
              <button
                key={note.id}
                type="button"
                onPointerDown={() => onPlay(idx)}
                onPointerEnter={(e) => handleStrumEnter(idx, e)}
                className={`group flex w-full flex-col items-center justify-end gap-2 rounded-2xl px-0.5 py-2 transition-colors select-none ${stringHeights[idx]} ${
                  isTarget ? 'animate-target-pulse bg-[#FFDE59]/25 ring-2 ring-[#FFDE59]' : 'hover:bg-white/10'
                }`}
              >
                {/* Vertical Glowing String */}
                <span
                  className={`w-1.5 flex-1 rounded-full sm:w-2 ${isPlucked ? 'animate-string-twang-v' : ''}`}
                  style={{
                    background: isPlucked
                      ? `linear-gradient(180deg, #FFFFFF 0%, #FFE066 50%, ${note.color} 100%)`
                      : `linear-gradient(180deg, #FFF4C2 0%, #FFD14D 100%)`,
                    boxShadow: isPlucked ? `0 0 14px #FFE066` : '0 0 4px rgba(255,224,102,0.5)',
                  }}
                />

                {/* Cute Round Color Gem Pin */}
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#FFF8D6] font-display text-xs font-bold text-white shadow-sm sm:h-11 sm:w-11 sm:text-sm"
                  style={{ backgroundColor: note.color }}
                >
                  {note.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Golden Wooden Base Pedestal */}
        <div
          className="mt-2 h-7 w-full rounded-b-2xl rounded-t-md border-4 border-[#B37C0B] bg-gradient-to-r from-[#F5B01B] via-[#FFE580] to-[#F5B01B] shadow-md"
          aria-hidden="true"
        />
      </div>

      {/* Magic Harp Arpeggio Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <span className="font-display text-sm font-bold text-[#6E5444]">Acordes mágicos:</span>
        {['Sol de Mañana', 'Brisa Lunar', 'Estrella Feliz', 'Sueño Dulce'].map((name, idx) => (
          <button
            key={name}
            type="button"
            onPointerDown={() => soundEngine.playHarpArpeggio(idx, 0.34)}
            className="btn-toy-sun min-h-11 rounded-2xl px-4 py-2 font-display text-sm font-bold"
          >
            {name}
          </button>
        ))}
      </div>

      <p className="mt-3 text-center text-sm font-bold text-[#6E5444]">
        ¡Desliza tu dedo por las cuerdas doradas o toca un acorde mágico para escuchar el arpa!
      </p>
    </div>
  );
}
