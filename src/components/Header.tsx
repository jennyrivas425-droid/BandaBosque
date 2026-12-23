import { Volume2, VolumeX } from 'lucide-react';
import { TRANSLATIONS } from '../data/i18n';
import type { GameView, LanguageCode } from '../types/game';

interface HeaderProps {
  currentView: GameView;
  language: LanguageCode;
  soundEnabled: boolean;
  onNavigate: (view: GameView) => void;
  onToggleSound: () => void;
}

export function Header({
  currentView,
  language,
  soundEnabled,
  onNavigate,
  onToggleSound,
}: HeaderProps) {
  const t = TRANSLATIONS[language];

  const navItems: { id: GameView; label: string; color: string }[] = [
    { id: 'INSTRUMENTS', label: t.navInstruments, color: '#F25C54' },
    { id: 'MELODY_GAME', label: t.navGames, color: '#3194DE' },
    { id: 'BAND_STAGE', label: t.navBand, color: '#2FA660' },
    { id: 'SHOP', label: t.navShop, color: '#F5A618' },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b-[3px] border-[#F0E2C6] bg-[#FFFDF7]/94 backdrop-blur-sm"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:gap-6 sm:px-6 sm:py-3">
        <button
          type="button"
          onClick={() => onNavigate('TITLE')}
          className="font-display text-xl font-bold tracking-tight text-[#4B3224] whitespace-nowrap shrink-0 transition-transform hover:scale-105 sm:text-2xl"
        >
          {t.appName}
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`border-b-[3px] pb-0.5 font-display text-lg font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#4B3224]'
                    : 'border-transparent text-[#6E5444] hover:text-[#4B3224]'
                }`}
                style={active ? { borderColor: item.color } : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? t.soundOff : t.soundOn}
          className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-sm font-semibold whitespace-nowrap shrink-0 sm:gap-2 sm:px-4 sm:text-base ${
            soundEnabled ? 'btn-toy-meadow' : 'btn-toy-cream'
          }`}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4 shrink-0" /> : <VolumeX className="h-4 w-4 shrink-0" />}
          <span>{soundEnabled ? t.soundOn : t.soundOff}</span>
        </button>
      </div>

      {/* Touch-friendly single-row phone & portrait tablet nav */}
      <nav
        aria-label="Navegación móvil"
        className="flex items-center justify-around gap-1.5 overflow-x-auto border-t-2 border-[#F3E7CF] px-2 py-2 lg:hidden"
      >
        {navItems.map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-10 rounded-xl px-3 py-1.5 font-display text-sm font-semibold whitespace-nowrap shrink-0 transition-colors sm:px-5 sm:text-base ${
                active
                  ? 'text-white shadow-sm'
                  : 'text-[#6E5444] hover:bg-[#FFF3DC]'
              }`}
              style={active ? { backgroundColor: item.color } : undefined}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
