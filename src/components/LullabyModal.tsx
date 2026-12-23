import { Moon, Pause, Play, Sparkles, Timer, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { NOTES } from '../data/gameData';

interface LullabyModalProps {
  onClose: () => void;
}

interface LullabySong {
  id: string;
  title: string;
  subtitle: string;
  tempoMs: number;
  harpNotes: (number | null)[];
  fluteNotes: (number | null)[];
}

const LULLABIES: LullabySong[] = [
  {
    id: 'estrellita',
    title: 'Estrellita Suave',
    subtitle: 'Arpa tibia y flauta de madera lenta',
    tempoMs: 760,
    harpNotes: [0, 4, 0, 4, 3, 4, 0, 4, 2, 4, 1, 4, 0, 2, 4, null],
    fluteNotes: [0, 0, 4, 4, 5, 5, 4, null, 3, 3, 2, 2, 1, 1, 0, null],
  },
  {
    id: 'brisa',
    title: 'Brisa de Luna',
    subtitle: 'Acordes serenos para respirar despacio',
    tempoMs: 920,
    harpNotes: [0, 2, 4, 2, 3, 5, 4, 2, 1, 3, 4, 2, 0, 2, 4, null],
    fluteNotes: [4, null, 5, 4, 2, null, 3, 2, 1, null, 2, 1, 0, null, null, null],
  },
  {
    id: 'hadas',
    title: 'Sueño de Hadas',
    subtitle: 'Arpegios brillantes muy bajitos',
    tempoMs: 840,
    harpNotes: [0, 4, 7, 4, 5, 2, 4, 2, 3, 5, 7, 5, 4, 2, 0, null],
    fluteNotes: [7, null, 6, 4, 5, null, 4, 2, 3, null, 4, 2, 0, null, null, null],
  },
];

const TIMER_OPTIONS: { minutes: number | null; label: string }[] = [
  { minutes: 5, label: '5 min' },
  { minutes: 10, label: '10 min' },
  { minutes: 15, label: '15 min' },
  { minutes: null, label: '∞' },
];

const STARS = [
  { top: '8%', left: '12%', delay: '0s', size: 'h-2 w-2' },
  { top: '14%', left: '30%', delay: '0.7s', size: 'h-1.5 w-1.5' },
  { top: '10%', right: '20%', delay: '1.2s', size: 'h-2.5 w-2.5' },
  { top: '22%', right: '9%', delay: '0.3s', size: 'h-1.5 w-1.5' },
  { top: '34%', left: '8%', delay: '1.6s', size: 'h-2 w-2' },
  { top: '42%', right: '14%', delay: '0.9s', size: 'h-2 w-2' },
  { top: '65%', left: '16%', delay: '1.4s', size: 'h-1.5 w-1.5' },
  { top: '76%', right: '22%', delay: '0.5s', size: 'h-2 w-2' },
  { top: '82%', left: '38%', delay: '1.9s', size: 'h-1.5 w-1.5' },
  { top: '18%', left: '54%', delay: '0.4s', size: 'h-2 w-2' },
  { top: '70%', right: '8%', delay: '1.1s', size: 'h-1.5 w-1.5' },
  { top: '52%', left: '6%', delay: '2.1s', size: 'h-2 w-2' },
];

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function LullabyModal({ onClose }: LullabyModalProps) {
  const [selectedId, setSelectedId] = useState<string>(LULLABIES[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(5);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(5 * 60);

  const audioIntervalRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const activeSong = LULLABIES.find((s) => s.id === selectedId) ?? LULLABIES[0];

  const stopPlayback = useCallback(() => {
    if (audioIntervalRef.current !== null) {
      window.clearInterval(audioIntervalRef.current);
      audioIntervalRef.current = null;
    }
    if (countdownRef.current !== null) {
      window.clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  useEffect(() => {
    if (!isPlaying) return;

    stepRef.current = 0;
    const tick = () => {
      const idx = stepRef.current % activeSong.harpNotes.length;
      const harpNote = activeSong.harpNotes[idx];
      const fluteNote = activeSong.fluteNotes[idx];

      if (harpNote !== null) {
        soundEngine.playNote('arpa', NOTES[harpNote].freq * 0.5, harpNote, 0.17);
      }
      if (fluteNote !== null) {
        soundEngine.playNote('flauta', NOTES[fluteNote].freq, fluteNote, 0.16);
      }
      stepRef.current += 1;
    };

    tick();
    audioIntervalRef.current = window.setInterval(tick, activeSong.tempoMs);

    return () => {
      if (audioIntervalRef.current !== null) {
        window.clearInterval(audioIntervalRef.current);
        audioIntervalRef.current = null;
      }
    };
  }, [isPlaying, activeSong]);

  useEffect(() => {
    if (!isPlaying || timerMinutes === null) {
      if (countdownRef.current !== null) {
        window.clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      return;
    }

    countdownRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          stopPlayback();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current !== null) {
        window.clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    };
  }, [isPlaying, timerMinutes, stopPlayback]);

  const handleTogglePlay = () => {
    soundEngine.stopBandLoop();
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (timerMinutes !== null && (secondsLeft === null || secondsLeft === 0)) {
      setSecondsLeft(timerMinutes * 60);
    }
    setIsPlaying(true);
  };

  const handleSelectTimer = (minutes: number | null) => {
    setTimerMinutes(minutes);
    setSecondsLeft(minutes === null ? null : minutes * 60);
  };

  const handleClose = () => {
    stopPlayback();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#0E1833] via-[#1B2A52] to-[#282E63] p-4 text-[#FFF7E2]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lullaby-title"
    >
      {/* Twinkling Night Sky Stars */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          className={`animate-sparkle-twinkle pointer-events-none absolute rounded-full bg-[#FFE899] shadow-[0_0_10px_#FFE899] ${star.size}`}
          style={{
            top: star.top,
            left: star.left,
            right: star.right,
            animationDelay: star.delay,
          }}
          aria-hidden="true"
        />
      ))}

      <div className="relative z-10 w-full max-w-2xl rounded-[2.5rem] border-[3px] border-white/20 bg-[#182548]/85 p-6 shadow-2xl backdrop-blur-md sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Cerrar Hora de Dormir"
          className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#FFF7E2] transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Moon Header */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-[#FFF1A8] to-[#F5C542] text-[#282E63] shadow-[0_0_40px_rgba(255,232,153,0.45)] ${
              isPlaying ? 'animate-animal-idle' : ''
            }`}
          >
            <Moon className="h-10 w-10 fill-current" />
            <Sparkles
              className="absolute -right-2 -top-1 h-5 w-5 text-[#FFE899]"
              aria-hidden="true"
            />
          </div>

          <p className="mt-4 text-xs font-bold tracking-wide text-[#C9D6FF]">
            Arpa y flauta suave del bosque
          </p>
          <h2 id="lullaby-title" className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            Hora de Dormir
          </h2>
          <p className="mt-1.5 max-w-md text-sm font-semibold text-[#D6E0FF]">
            Melodías tranquilas y bajitas para acompañar el descanso.
          </p>
        </div>

        {/* Lullaby Selection */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {LULLABIES.map((song) => {
            const active = song.id === activeSong.id;
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => setSelectedId(song.id)}
                className={`rounded-3xl border-2 p-4 text-left transition-all ${
                  active
                    ? 'border-[#FFE899] bg-[#2D3E72] shadow-lg'
                    : 'border-white/15 bg-white/5 hover:bg-white/10'
                }`}
              >
                <p className="font-display text-base font-bold text-white">{song.title}</p>
                <p className="mt-1 text-xs font-semibold text-[#C9D6FF]">{song.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Sleep Timer */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-3xl border-2 border-white/15 bg-white/5 p-4 sm:flex-row">
          <div className="flex items-center gap-2 text-sm font-bold text-[#E6ECFF]">
            <Timer className="h-4 w-4 text-[#FFE899]" />
            <span>Temporizador:</span>
            {timerMinutes !== null && secondsLeft !== null && (
              <span className="tabular-nums font-display text-base text-[#FFE899]">
                {formatCountdown(secondsLeft)}
              </span>
            )}
            {timerMinutes === null && (
              <span className="font-display text-base text-[#FFE899]">Sin límite</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TIMER_OPTIONS.map((opt) => {
              const selected = timerMinutes === opt.minutes;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleSelectTimer(opt.minutes)}
                  className={`rounded-2xl px-3.5 py-2 font-display text-xs font-bold transition-colors ${
                    selected
                      ? 'bg-[#FFE899] text-[#1D2B52]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Play / Stop Action */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`flex min-h-14 items-center gap-2.5 rounded-3xl px-8 py-3 font-display text-lg font-bold transition-transform active:scale-95 ${
              isPlaying
                ? 'border-2 border-white/30 bg-[#3C4F8A] text-white shadow-lg'
                : 'bg-gradient-to-b from-[#FFE899] to-[#F5C542] text-[#1B2A52] shadow-[0_6px_0_#C2921B]'
            }`}
          >
            {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
            <span>{isPlaying ? 'Pausar canción' : 'Reproducir nana'}</span>
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="flex min-h-14 items-center rounded-3xl border-2 border-white/20 bg-white/10 px-6 py-3 font-display text-base font-bold text-white hover:bg-white/15"
          >
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}
