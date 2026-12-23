import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { BandStage } from './components/BandStage';
import { ConfettiBurst } from './components/ConfettiBurst';
import { StarGlyph } from './components/CustomIcons';
import { Header } from './components/Header';
import { InstrumentStage } from './components/InstrumentStage';
import { LullabyModal } from './components/LullabyModal';
import { MelodyGame } from './components/MelodyGame';
import { ParentsCornerModal } from './components/ParentsCornerModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ShopView } from './components/ShopView';
import { TitleScreen } from './components/TitleScreen';
import { BAND_MEMBERS } from './data/gameData';
import { TRANSLATIONS } from './data/i18n';
import { getLevelInfo } from './utils/levels';
import type {
  AccessoryId,
  BackdropId,
  BandMemberId,
  CountryCode,
  GameView,
  InstrumentId,
  LanguageCode,
  PlayerProgress,
  SavedMelody,
  ShopPackDef,
  SongDef,
} from './types/game';
import { loadProgress, saveProgress } from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [currentView, setCurrentView] = useState<GameView>('TITLE');
  const [burstKey, setBurstKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showLullaby, setShowLullaby] = useState(false);
  const [showParentsCorner, setShowParentsCorner] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const t = TRANSLATIONS[progress.language];

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
  }, [progress.soundEnabled]);

  useEffect(() => {
    soundEngine.setMaxVolume(progress.maxVolume);
  }, [progress.maxVolume]);

  useEffect(() => {
    document.documentElement.lang = progress.language;
  }, [progress.language]);

  const showCelebration = useCallback((message: string) => {
    setToast(message);
    setBurstKey((prev) => prev + 1);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  // Automatically unlock new woodland band animals as the player levels up!
  useEffect(() => {
    const { level } = getLevelInfo(progress);
    const newlyEarned = BAND_MEMBERS.filter(
      (m) => m.unlockLevel <= level && !progress.unlockedBandMembers.includes(m.id)
    );
    if (newlyEarned.length === 0) return;

    setProgress((prev) => ({
      ...prev,
      unlockedBandMembers: Array.from(
        new Set([...prev.unlockedBandMembers, ...newlyEarned.map((m) => m.id)])
      ),
    }));
    soundEngine.playUnlockChime();
    showCelebration(
      `¡Nivel ${level}! ${newlyEarned[0].name} se unió a tu banda`
    );
  }, [
    progress.totalNotesPlayed,
    progress.completedSongs.length,
    progress.bestMelodyStreak,
    progress.chestStreak,
    progress.unlockedBandMembers,
    showCelebration,
  ]);

  const handleNavigate = (view: GameView) => {
    soundEngine.playPop();
    if (view !== 'BAND_STAGE') {
      soundEngine.stopBandLoop();
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playPop();
      return { ...prev, soundEnabled: next };
    });
  };

  const handleChangeLanguage = (language: LanguageCode) => {
    soundEngine.playPop();
    setProgress((prev) => ({ ...prev, language }));
  };

  const handleChangeCountry = (country: CountryCode) => {
    soundEngine.playPop();
    setProgress((prev) => ({ ...prev, country }));
  };

  const handleSaveMelody = (melody: SavedMelody) => {
    setProgress((prev) => ({
      ...prev,
      savedMelodies: [melody, ...prev.savedMelodies],
    }));
    showCelebration(`"${melody.name}" guardada en tu playlist`);
  };

  const handleDeleteMelody = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedMelodies: prev.savedMelodies.filter((m) => m.id !== id),
    }));
  };

  const handleNotePlayed = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      totalNotesPlayed: prev.totalNotesPlayed + 1,
    }));
  }, []);

  const handleSongCompleted = useCallback(
    (song: SongDef) => {
      setProgress((prev) => ({
        ...prev,
        stars: prev.stars + song.starsReward,
        completedSongs: prev.completedSongs.includes(song.id)
          ? prev.completedSongs
          : [...prev.completedSongs, song.id],
      }));
      showCelebration(`+${song.starsReward} ${t.starsWord} — ${song.title}`);
    },
    [showCelebration, t.starsWord]
  );

  const handleClaimDailyChest = useCallback(
    (rewardStars: number, dateStr: string, nextStreak: number) => {
      setProgress((prev) => {
        if (prev.lastChestClaimDate === dateStr) return prev;
        return {
          ...prev,
          stars: prev.stars + rewardStars,
          lastChestClaimDate: dateStr,
          chestStreak: nextStreak,
        };
      });
      showCelebration(`+${rewardStars} ${t.starsWord} del Cofre Diario`);
    },
    [showCelebration, t.starsWord]
  );

  const handleUpdateMaxVolume = useCallback((volume: number) => {
    setProgress((prev) => ({ ...prev, maxVolume: volume }));
  }, []);

  const handleToggleShopDisabled = useCallback(() => {
    setProgress((prev) => ({ ...prev, shopDisabled: !prev.shopDisabled }));
  }, []);

  const handleWinMelodyRound = useCallback(
    (stars: number, newStreak: number) => {
      setProgress((prev) => ({
        ...prev,
        stars: prev.stars + stars,
        bestMelodyStreak: Math.max(prev.bestMelodyStreak, newStreak),
      }));
      showCelebration(`+${stars} ${t.starsWord}`);
    },
    [showCelebration, t.starsWord]
  );

  const handleUnlockInstrumentWithStars = (id: InstrumentId, cost: number) => {
    setProgress((prev) => {
      if (prev.unlockedInstruments.includes(id) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedInstruments: [...prev.unlockedInstruments, id],
      };
    });
    soundEngine.playUnlockChime();
    showCelebration(t.unlocked);
  };

  const handleUnlockBandMemberWithStars = (id: BandMemberId, cost: number) => {
    setProgress((prev) => {
      if (prev.unlockedBandMembers.includes(id) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedBandMembers: [...prev.unlockedBandMembers, id],
      };
    });
    soundEngine.playUnlockChime();
    showCelebration(t.unlocked);
  };

  const handleUnlockBackdropWithStars = (id: BackdropId, cost: number) => {
    setProgress((prev) => {
      if (prev.unlockedBackdrops.includes(id) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedBackdrops: [...prev.unlockedBackdrops, id],
        activeBackdrop: id,
      };
    });
    soundEngine.playUnlockChime();
    showCelebration(t.unlocked);
  };

  const handleUnlockAccessoryWithStars = (id: AccessoryId, cost: number) => {
    setProgress((prev) => {
      if (prev.unlockedAccessories.includes(id) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedAccessories: [...prev.unlockedAccessories, id],
        activeAccessory: id,
      };
    });
    soundEngine.playUnlockChime();
    showCelebration(t.unlocked);
  };

  const handlePurchasePack = (packId: ShopPackDef['id']) => {
    setProgress((prev) => {
      const nextPacks = Array.from(new Set([...prev.purchasedPacks, packId]));
      if (packId === 'pack_instrumentos') {
        return {
          ...prev,
          purchasedPacks: nextPacks,
          unlockedInstruments: ['xilofono', 'tambores', 'piano', 'guitarra', 'flauta', 'arpa'],
        };
      }
      if (packId === 'pack_escenario') {
        return {
          ...prev,
          purchasedPacks: nextPacks,
          unlockedBandMembers: BAND_MEMBERS.map((m) => m.id),
          unlockedBackdrops: ['bosque', 'estrellas', 'arcoiris'],
          unlockedAccessories: ['ninguno', 'corona', 'fiesta', 'gafas'],
        };
      }
      if (packId === 'pack_cumpleanos') {
        return {
          ...prev,
          purchasedPacks: nextPacks,
          stars: prev.stars + 25,
          unlockedBackdrops: Array.from(new Set([...prev.unlockedBackdrops, 'arcoiris'])),
          unlockedAccessories: Array.from(new Set([...prev.unlockedAccessories, 'fiesta'])),
        };
      }
      if (packId === 'pack_navidad') {
        return {
          ...prev,
          purchasedPacks: nextPacks,
          stars: prev.stars + 30,
          unlockedBackdrops: Array.from(new Set([...prev.unlockedBackdrops, 'estrellas'])),
          unlockedAccessories: Array.from(new Set([...prev.unlockedAccessories, 'corona'])),
        };
      }
      if (packId === 'pack_primavera') {
        return {
          ...prev,
          purchasedPacks: nextPacks,
          stars: prev.stars + 25,
          unlockedBackdrops: Array.from(new Set([...prev.unlockedBackdrops, 'arcoiris'])),
          unlockedAccessories: Array.from(new Set([...prev.unlockedAccessories, 'gafas'])),
        };
      }
      return {
        ...prev,
        purchasedPacks: Array.from(
          new Set([...nextPacks, 'pack_instrumentos', 'pack_escenario', 'pack_completo'])
        ),
        stars: prev.stars + 50,
        unlockedInstruments: ['xilofono', 'tambores', 'piano', 'guitarra', 'flauta', 'arpa'],
        unlockedBandMembers: BAND_MEMBERS.map((m) => m.id),
        unlockedBackdrops: ['bosque', 'estrellas', 'arcoiris'],
        unlockedAccessories: ['ninguno', 'corona', 'fiesta', 'gafas'],
      };
    });
    showCelebration(t.unlocked);
  };

  return (
    <div className="flex min-h-screen flex-col text-[#4B3224]">
      <Header
        currentView={currentView}
        language={progress.language}
        soundEnabled={progress.soundEnabled}
        onNavigate={handleNavigate}
        onToggleSound={handleToggleSound}
      />

      <main className="flex-1">
        {currentView === 'TITLE' && (
          <TitleScreen
            progress={progress}
            onNavigate={handleNavigate}
            onPlayWelcomeSound={() => soundEngine.playSuccessFanfare()}
            onChangeLanguage={handleChangeLanguage}
            onChangeCountry={handleChangeCountry}
            onClaimDailyChest={handleClaimDailyChest}
            onOpenLullaby={() => setShowLullaby(true)}
            onOpenParentsCorner={() => setShowParentsCorner(true)}
          />
        )}

        {currentView === 'INSTRUMENTS' && (
          <InstrumentStage
            progress={progress}
            onNotePlayed={handleNotePlayed}
            onSongCompleted={handleSongCompleted}
            onOpenShop={() => handleNavigate('SHOP')}
          />
        )}

        {currentView === 'MELODY_GAME' && (
          <MelodyGame
            progress={progress}
            onWinRound={handleWinMelodyRound}
            onNotePlayed={handleNotePlayed}
            onOpenLullaby={() => setShowLullaby(true)}
          />
        )}

        {currentView === 'BAND_STAGE' && (
          <BandStage
            progress={progress}
            onChangeBackdrop={(id) => setProgress((prev) => ({ ...prev, activeBackdrop: id }))}
            onChangeAccessory={(id) => setProgress((prev) => ({ ...prev, activeAccessory: id }))}
            onSaveMelody={handleSaveMelody}
            onDeleteMelody={handleDeleteMelody}
            onOpenShop={() => handleNavigate('SHOP')}
          />
        )}

        {currentView === 'SHOP' && (
          <ShopView
            progress={progress}
            onChangeLanguage={handleChangeLanguage}
            onChangeCountry={handleChangeCountry}
            onUnlockInstrumentWithStars={handleUnlockInstrumentWithStars}
            onUnlockBandMemberWithStars={handleUnlockBandMemberWithStars}
            onUnlockBackdropWithStars={handleUnlockBackdropWithStars}
            onUnlockAccessoryWithStars={handleUnlockAccessoryWithStars}
            onPurchasePack={handlePurchasePack}
            onOpenParentsCorner={() => setShowParentsCorner(true)}
          />
        )}
      </main>

      <footer className="mt-10 border-t-[3px] border-[#F0E2C6]/80 bg-[#FFFDF7]/85 px-4 py-5 text-center font-display text-sm font-semibold text-[#6E5444] backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 sm:flex-row sm:gap-4">
          <span>{t.footerText}</span>
          <button
            type="button"
            onClick={() => setShowParentsCorner(true)}
            className="text-[#4B3224] underline hover:text-[#2FA660]"
          >
            Rincón de Papás
          </button>
          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            className="text-[#4B3224] underline hover:text-[#2FA660]"
          >
            Política de privacidad
          </button>
        </div>
      </footer>

      {showPrivacy && <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />}
      {showLullaby && <LullabyModal onClose={() => setShowLullaby(false)} />}
      {showParentsCorner && (
        <ParentsCornerModal
          progress={progress}
          onChangeMaxVolume={handleUpdateMaxVolume}
          onToggleShopDisabled={handleToggleShopDisabled}
          onOpenPrivacy={() => setShowPrivacy(true)}
          onClose={() => setShowParentsCorner(false)}
        />
      )}

      <ConfettiBurst burstKey={burstKey} />

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-3xl border-[3px] border-[#FFDE59] bg-[#4B3224] px-6 py-3 font-display text-base font-bold text-white shadow-xl"
        >
          <StarGlyph className="h-6 w-6 shrink-0" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 rounded-2xl border-2 border-white bg-[#F5A618] px-4 py-2 font-display text-xs font-bold text-[#4B3224] shadow-lg"
        >
          Modo sin conexión activo
        </div>
      )}
    </div>
  );
}
