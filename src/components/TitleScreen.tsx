import { Moon, Music, Music2, Play, ShieldCheck, ShoppingBag, Sparkles, Users } from 'lucide-react';
import { WOODLAND_CONCERT_BANNER } from '../data/gameData';
import { TRANSLATIONS } from '../data/i18n';
import type { CountryCode, GameView, LanguageCode, PlayerProgress } from '../types/game';
import { StarGlyph } from './CustomIcons';
import { DailyChestCard } from './DailyChestCard';
import { LocaleSelectorBar } from './LocaleSelectorBar';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  progress: PlayerProgress;
  onNavigate: (view: GameView) => void;
  onPlayWelcomeSound: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeCountry: (country: CountryCode) => void;
  onClaimDailyChest: (rewardStars: number, dateStr: string, nextStreak: number) => void;
  onOpenLullaby: () => void;
  onOpenParentsCorner: () => void;
}

export function TitleScreen({
  progress,
  onNavigate,
  onPlayWelcomeSound,
  onChangeLanguage,
  onChangeCountry,
  onClaimDailyChest,
  onOpenLullaby,
  onOpenParentsCorner,
}: TitleScreenProps) {
  const t = TRANSLATIONS[progress.language];

  const handleStart = () => {
    onPlayWelcomeSound();
    onNavigate('INSTRUMENTS');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Top Utility Bar: In-App Install Button + International Language & Country Selector */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PWAInstallButton />
        <LocaleSelectorBar
          compact
          language={progress.language}
          country={progress.country}
          onChangeLanguage={onChangeLanguage}
          onChangeCountry={onChangeCountry}
        />
      </div>

      {/* Sweet Storybook Hero Card */}
      <section className="storybook-card grid items-stretch gap-8 rounded-[2.5rem] p-5 sm:p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center gap-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#6E5444]">
            <span>{t.heroAge}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#4B3224]">
              {progress.stars} {t.starsWord}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-[#4B3224] sm:text-5xl">
            {t.heroTitle}
          </h1>

          <p className="max-w-lg text-lg font-semibold leading-relaxed text-[#6E5444]">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleStart}
              className="btn-toy-coral animate-cta-wiggle flex min-h-14 items-center gap-2.5 rounded-3xl px-8 py-3.5 font-display text-xl font-bold whitespace-nowrap shrink-0"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>{t.startPlaying}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('BAND_STAGE')}
              className="btn-toy-cream flex min-h-14 items-center gap-2 rounded-3xl px-6 py-3.5 font-display text-lg font-bold whitespace-nowrap shrink-0"
            >
              <span>{t.seeMyBand}</span>
            </button>
          </div>
        </div>

        {/* Animated Cohesive Semi-Realistic Woodland Band Concert Banner */}
        <div
          onClick={handleStart}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleStart();
          }}
          aria-label="Abrir instrumentos y tocar con la Banda del Bosque"
          className="group relative cursor-pointer overflow-hidden rounded-[2rem] border-4 border-[#FFFFFF] bg-[#5C3A21] shadow-xl lg:col-span-7"
        >
          <img
            src={WOODLAND_CONCERT_BANNER}
            alt="Banda del Bosque: zorro, oso, ranita, gatito y mapache tocando juntos en un escenario rústico de madera con luces cálidas"
            referrerPolicy="no-referrer"
            className="animate-hero-alive h-full min-h-[280px] w-full object-cover sm:min-h-[380px]"
          />

          <div
            className="animate-spotlight pointer-events-none absolute -top-6 left-[12%] h-[120%] w-32 bg-gradient-to-b from-[#FFF5A6]/45 via-[#FFF5A6]/12 to-transparent blur-sm"
            style={{ clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)' }}
            aria-hidden="true"
          />
          <div
            className="animate-spotlight pointer-events-none absolute -top-6 right-[12%] h-[120%] w-32 bg-gradient-to-b from-[#FFE6A1]/45 via-[#FFF5A6]/12 to-transparent blur-sm"
            style={{ clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)', animationDelay: '1.6s' }}
            aria-hidden="true"
          />

          {[
            { top: '12%', left: '10%', delay: '0s', size: 'h-4 w-4' },
            { top: '8%', left: '24%', delay: '0.6s', size: 'h-5 w-5' },
            { top: '10%', right: '22%', delay: '1.1s', size: 'h-5 w-5' },
            { top: '16%', right: '9%', delay: '0.3s', size: 'h-4 w-4' },
            { top: '34%', left: '46%', delay: '1.4s', size: 'h-4 w-4' },
            { top: '48%', left: '18%', delay: '0.9s', size: 'h-3.5 w-3.5' },
            { top: '46%', right: '16%', delay: '1.7s', size: 'h-3.5 w-3.5' },
          ].map((s, idx) => (
            <Sparkles
              key={idx}
              className={`animate-sparkle-twinkle pointer-events-none absolute text-[#FFF39C] drop-shadow-[0_0_8px_rgba(255,224,102,0.9)] ${s.size}`}
              style={{ top: s.top, left: s.left, right: s.right, animationDelay: s.delay }}
              aria-hidden="true"
            />
          ))}

          {[
            { left: '16%', bottom: '28%', color: '#FF6B6B', delay: '0s' },
            { left: '34%', bottom: '44%', color: '#FFD14D', delay: '0.9s' },
            { left: '50%', bottom: '26%', color: '#4DA6F0', delay: '1.7s' },
            { left: '68%', bottom: '48%', color: '#45C47B', delay: '0.4s' },
            { left: '80%', bottom: '24%', color: '#F272A8', delay: '2.2s' },
          ].map((n, idx) => (
            <span
              key={idx}
              className="animate-note-drift pointer-events-none absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-white/90 shadow-md"
              style={{ left: n.left, bottom: n.bottom, color: n.color, animationDelay: n.delay }}
              aria-hidden="true"
            >
              {idx % 2 === 0 ? <Music2 className="h-4 w-4" /> : <Music className="h-4 w-4" />}
            </span>
          ))}
        </div>
      </section>

      {/* Daily Chest + Bedtime Mode + Parents Corner */}
      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <DailyChestCard
            lastChestClaimDate={progress.lastChestClaimDate}
            chestStreak={progress.chestStreak}
            onClaim={onClaimDailyChest}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1">
          <button
            type="button"
            onClick={onOpenLullaby}
            className="flex items-center gap-3 rounded-[2rem] border-[3px] border-white bg-gradient-to-br from-[#233261] to-[#3B4A85] p-4 text-left text-white shadow-[0_8px_0_#152042] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFE899]/20 text-[#FFE899]">
              <Moon className="h-6 w-6 fill-current" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-base font-bold leading-tight">Hora de Dormir</p>
              <p className="text-xs font-semibold text-[#CBD6FF]">Nanas suaves</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenParentsCorner}
            className="storybook-card flex items-center gap-3 rounded-[2rem] p-4 text-left transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8FAF0] text-[#2FA660]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-base font-bold leading-tight text-[#4B3224]">
                Rincón de Papás
              </p>
              <p className="text-xs font-semibold text-[#6E5444]">Volumen y control</p>
            </div>
          </button>
        </div>
      </section>

      {/* 3 Colorful Play Mode Buttons */}
      <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('INSTRUMENTS')}
          className="storybook-card group flex h-full flex-col items-start justify-between gap-4 rounded-[2rem] p-6 text-left transition-transform hover:-translate-y-1.5"
        >
          <div className="animate-icon-hop flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white bg-[#FF6B6B] text-white shadow-[0_4px_0_#D44848]">
            <Music className="h-7 w-7" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#4B3224]">
              {t.studioTitle}
            </h2>
            <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#6E5444]">
              {t.studioDesc}
            </p>
          </div>
          <span className="font-display text-base font-bold text-[#F25C54] group-hover:underline">
            {t.playNow}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('MELODY_GAME')}
          className="storybook-card group flex h-full flex-col items-start justify-between gap-4 rounded-[2rem] p-6 text-left transition-transform hover:-translate-y-1.5"
        >
          <div
            className="animate-icon-hop flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white bg-[#43A4EB] text-white shadow-[0_4px_0_#277EC2]"
            style={{ animationDelay: '0.5s' }}
          >
            <StarGlyph className="h-8 w-8" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#4B3224]">
              {t.melodyTitle}
            </h2>
            <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#6E5444]">
              {t.melodyDesc}
            </p>
          </div>
          <span className="font-display text-base font-bold text-[#3194DE] group-hover:underline">
            {t.playChallenge}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('BAND_STAGE')}
          className="storybook-card group flex h-full flex-col items-start justify-between gap-4 rounded-[2rem] p-6 text-left transition-transform hover:-translate-y-1.5 sm:col-span-2 lg:col-span-1"
        >
          <div
            className="animate-icon-hop flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white bg-[#38B06B] text-white shadow-[0_4px_0_#25874F]"
            style={{ animationDelay: '1s' }}
          >
            <Users className="h-7 w-7" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#4B3224]">
              {t.bandCardTitle}
            </h2>
            <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#6E5444]">
              {t.bandCardDesc}
            </p>
          </div>
          <span className="font-display text-base font-bold text-[#2FA660] group-hover:underline">
            {t.buildBand}
          </span>
        </button>
      </section>

      {/* Cute Shop Invitation Banner */}
      <section className="storybook-card mt-8 flex flex-col items-start justify-between gap-4 rounded-[2rem] bg-[#FFF8E6]/95 px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#4B3224]">
            {t.shopCtaTitle}
          </h2>
          <p className="mt-0.5 text-sm font-semibold text-[#6E5444]">
            {t.shopCtaDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('SHOP')}
          className="btn-toy-sun flex min-h-12 items-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold whitespace-nowrap shrink-0"
        >
          <ShoppingBag className="h-5 w-5" />
          <span>{t.openShop}</span>
        </button>
      </section>
    </div>
  );
}
