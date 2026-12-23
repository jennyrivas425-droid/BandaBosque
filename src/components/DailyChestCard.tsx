import { Gift, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { StarGlyph } from './CustomIcons';

interface DailyChestCardProps {
  lastChestClaimDate: string | null;
  chestStreak: number;
  onClaim: (rewardStars: number, dateStr: string, nextStreak: number) => void;
}

function getLocalDateKey(date: Date): string {
  return date.toLocaleDateString('en-CA');
}

function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function DailyChestCard({
  lastChestClaimDate,
  chestStreak,
  onClaim,
}: DailyChestCardProps) {
  const [justOpened, setJustOpened] = useState(false);

  const todayKey = getLocalDateKey(new Date());
  const yesterdayKey = getYesterdayDateKey();
  const claimedToday = lastChestClaimDate === todayKey;

  const isStreakActive = lastChestClaimDate === todayKey || lastChestClaimDate === yesterdayKey;
  const displayStreak = isStreakActive ? chestStreak : 0;
  const nextStreak = lastChestClaimDate === yesterdayKey ? chestStreak + 1 : 1;
  const nextReward = Math.min(15, 8 + nextStreak);

  const handleOpenChest = () => {
    if (claimedToday) return;
    setJustOpened(true);
    soundEngine.playUnlockChime();
    onClaim(nextReward, todayKey, nextStreak);
    window.setTimeout(() => setJustOpened(false), 1200);
  };

  return (
    <div
      className={`storybook-card relative overflow-hidden rounded-[2rem] p-5 transition-colors sm:p-6 ${
        claimedToday
          ? 'bg-[#FFFDF7]/95'
          : 'bg-gradient-to-br from-[#FFF6D6] via-[#FFFDF7] to-[#FFE8B6]'
      }`}
    >
      {!claimedToday && (
        <Sparkles
          className="animate-sparkle-twinkle pointer-events-none absolute right-5 top-4 h-5 w-5 text-[#F5A618]"
          aria-hidden="true"
        />
      )}

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border-[3px] border-white shadow-[0_6px_0_#C27B10] transition-transform ${
              claimedToday
                ? 'bg-[#E5D3B3] shadow-[0_5px_0_#BDA682]'
                : justOpened
                ? 'scale-110 bg-[#FFDE59]'
                : 'animate-icon-hop bg-gradient-to-b from-[#FFDE59] to-[#F5A618]'
            }`}
          >
            <Gift className={`h-8 w-8 ${claimedToday ? 'text-[#7D634E]' : 'text-[#4B3224]'}`} />
            {!claimedToday && (
              <span
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#FF6B6B] text-[10px] font-bold text-white"
                aria-hidden="true"
              >
                !
              </span>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6E5444]">
              <span>Cofre diario del bosque</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#4B3224]">
                Racha: {displayStreak} {displayStreak === 1 ? 'día' : 'días'}
              </span>
            </div>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[#4B3224] sm:text-2xl">
              {claimedToday ? '¡Cofre abierto por hoy!' : `Abre tu regalo (+${nextReward} estrellas)`}
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-[#6E5444]">
              {claimedToday
                ? 'Vuelve mañana para seguir sumando estrellas y mantener tu racha.'
                : 'Cada día que entras a jugar, el bosque te regala estrellas doradas.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={claimedToday}
          onClick={handleOpenChest}
          className={`flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold whitespace-nowrap ${
            claimedToday
              ? 'border-2 border-[#E3D1B0] bg-[#F5ECD9] text-[#8A6E57]'
              : 'btn-toy-sun animate-cta-wiggle'
          }`}
        >
          <StarGlyph className="h-5 w-5" />
          <span>{claimedToday ? 'Vuelve mañana' : 'Abrir cofre'}</span>
        </button>
      </div>
    </div>
  );
}
