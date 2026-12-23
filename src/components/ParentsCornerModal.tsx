import {
  Flame,
  Gift,
  Music,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { BAND_MEMBERS } from '../data/gameData';
import type { PlayerProgress } from '../types/game';
import { getLevelInfo } from '../utils/levels';
import { StarGlyph } from './CustomIcons';

interface ParentsCornerModalProps {
  progress: PlayerProgress;
  onChangeMaxVolume: (volume: number) => void;
  onToggleShopDisabled: () => void;
  onOpenPrivacy: () => void;
  onClose: () => void;
}

export function ParentsCornerModal({
  progress,
  onChangeMaxVolume,
  onToggleShopDisabled,
  onOpenPrivacy,
  onClose,
}: ParentsCornerModalProps) {
  const challenge = useMemo(() => {
    const a = 4 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 6);
    return { a, b, answer: a + b };
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number.parseInt(input.trim(), 10) === challenge.answer) {
      soundEngine.playPop();
      setUnlocked(true);
      setError(false);
    } else {
      soundEngine.playGentleOops();
      setError(true);
    }
  };

  const volumePercent = Math.round(progress.maxVolume * 100);
  const levelInfo = getLevelInfo(progress);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#4B3224]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parents-corner-title"
    >
      <div className="storybook-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar Rincón de Papás"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF0D6] text-[#4B3224] hover:bg-[#FFE4B5]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8FAF0] text-[#2FA660]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <h2 id="parents-corner-title" className="font-display text-2xl font-bold text-[#4B3224]">
              Rincón de Papás
            </h2>
            <p className="text-sm font-semibold text-[#6E5444]">
              Progreso musical, volumen seguro y control de tienda.
            </p>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <div className="rounded-3xl bg-[#FFF8E6] p-5 text-center">
              <p className="text-sm font-bold text-[#6E5444]">
                Solo para adultos — resuelve esta suma para entrar:
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-[#4B3224]">
                {challenge.a} + {challenge.b} = ?
              </p>
              <input
                type="number"
                inputMode="numeric"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setError(false);
                }}
                placeholder="Respuesta"
                className="mt-4 w-36 rounded-2xl border-2 border-[#EBDAB9] bg-white px-4 py-2.5 text-center font-display text-xl font-bold text-[#4B3224] outline-none focus:border-[#43A4EB]"
              />
              {error && (
                <p className="mt-2 text-xs font-bold text-[#D44848]">
                  Respuesta incorrecta, intenta de nuevo.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-toy-cream min-h-11 rounded-2xl px-5 py-2 font-display text-sm font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-toy-meadow min-h-11 rounded-2xl px-6 py-2 font-display text-sm font-bold"
              >
                Entrar
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            {/* 6 Stats Cards */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#4B3224]">
                  Progreso del pequeño músico
                </h3>
                <span className="font-display text-sm font-bold text-[#3194DE]">
                  Nivel {levelInfo.level} · {progress.unlockedBandMembers.length}/{BAND_MEMBERS.length} animales
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E5444]">
                    <Music className="h-4 w-4 text-[#FF6B6B]" />
                    <span>Notas tocadas</span>
                  </div>
                  <p className="mt-1 tabular-nums font-display text-2xl font-bold text-[#4B3224]">
                    {progress.totalNotesPlayed}
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E5444]">
                    <Trophy className="h-4 w-4 text-[#F5A618]" />
                    <span>Canciones</span>
                  </div>
                  <p className="mt-1 tabular-nums font-display text-2xl font-bold text-[#4B3224]">
                    {progress.completedSongs.length}
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E5444]">
                    <Flame className="h-4 w-4 text-[#FF9A44]" />
                    <span>Mejor racha</span>
                  </div>
                  <p className="mt-1 tabular-nums font-display text-2xl font-bold text-[#4B3224]">
                    {progress.bestMelodyStreak}
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E5444]">
                    <Music className="h-4 w-4 text-[#43A4EB]" />
                    <span>Melodías guard.</span>
                  </div>
                  <p className="mt-1 tabular-nums font-display text-2xl font-bold text-[#4B3224]">
                    {progress.savedMelodies.length}
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E5444]">
                    <Gift className="h-4 w-4 text-[#2FA660]" />
                    <span>Racha cofre</span>
                  </div>
                  <p className="mt-1 tabular-nums font-display text-2xl font-bold text-[#4B3224]">
                    {progress.chestStreak} d
                  </p>
                </div>

                <div className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#6E5444]">
                    <StarGlyph className="h-4 w-4" />
                    <span>Estrellas</span>
                  </div>
                  <p className="mt-1 tabular-nums font-display text-2xl font-bold text-[#4B3224]">
                    {progress.stars}
                  </p>
                </div>
              </div>
            </section>

            {/* Safe Volume Slider */}
            <section className="rounded-3xl border-2 border-[#F0E2C6] bg-[#FFF8E6] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-base font-bold text-[#4B3224]">
                  <Volume2 className="h-5 w-5 text-[#3194DE]" />
                  <span>Límite de volumen</span>
                </div>
                <span className="tabular-nums font-display text-lg font-bold text-[#3194DE]">
                  {volumePercent}%
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <input
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={progress.maxVolume}
                  onChange={(e) => {
                    const next = Number.parseFloat(e.target.value);
                    soundEngine.setMaxVolume(next);
                    onChangeMaxVolume(next);
                  }}
                  aria-label="Límite máximo de volumen"
                  className="h-3 flex-1 cursor-pointer accent-[#3194DE]"
                />
                <button
                  type="button"
                  onClick={() => soundEngine.playNote('xilofono', 523.25, 7, 0.36)}
                  className="btn-toy-cream min-h-10 rounded-2xl px-4 py-1.5 font-display text-xs font-bold whitespace-nowrap"
                >
                  Probar
                </button>
              </div>
              <p className="mt-2 text-xs font-semibold text-[#6E5444]">
                Protege los oídos sensibles limitando el volumen máximo de todos los instrumentos.
              </p>
            </section>

            {/* Shop Pause Toggle */}
            <section className="flex flex-col items-start justify-between gap-3 rounded-3xl border-2 border-[#F0E2C6] bg-[#FFFDF7] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <ShoppingBag className="mt-0.5 h-5 w-5 shrink-0 text-[#F5A618]" />
                <div>
                  <p className="font-display text-base font-bold text-[#4B3224]">
                    {progress.shopDisabled
                      ? 'Compras en Tienda desactivadas'
                      : 'Compras en Tienda activadas'}
                  </p>
                  <p className="text-xs font-semibold text-[#6E5444]">
                    Pausa los paquetes de pago. Los canjes con estrellas gratis seguirán funcionando.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onToggleShopDisabled();
                }}
                className={`min-h-11 shrink-0 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap ${
                  progress.shopDisabled ? 'btn-toy-meadow' : 'btn-toy-cream'
                }`}
              >
                {progress.shopDisabled ? 'Activar compras' : 'Pausar compras'}
              </button>
            </section>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPrivacy();
                }}
                className="font-display text-sm font-bold text-[#6E5444] underline hover:text-[#4B3224]"
              >
                Ver política de privacidad
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-toy-sky min-h-11 rounded-2xl px-6 py-2 font-display text-sm font-bold"
              >
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
