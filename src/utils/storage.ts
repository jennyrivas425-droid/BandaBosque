import type { BandMemberId, PlayerProgress } from '../types/game';

const STORAGE_KEY = 'banda_del_bosque_save_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  stars: 12,
  totalNotesPlayed: 0,
  bestMelodyStreak: 0,
  unlockedInstruments: ['xilofono', 'tambores', 'piano'],
  unlockedBandMembers: ['zorro', 'oso', 'ranita', 'gatito'],
  unlockedBackdrops: ['bosque'],
  unlockedAccessories: ['ninguno'],
  completedSongs: [],
  activeBackdrop: 'bosque',
  activeAccessory: 'ninguno',
  soundEnabled: true,
  purchasedPacks: [],
  language: 'es',
  country: 'US',
  savedMelodies: [],
  lastChestClaimDate: null,
  chestStreak: 0,
  maxVolume: 0.95,
  shopDisabled: false,
};

const VALID_MEMBERS: Set<string> = new Set([
  'zorro',
  'oso',
  'ranita',
  'gatito',
  'mapache',
  'conejita',
  'buho',
  'ardilla',
  'ciervo',
  'pinguino',
]);

function isValidBandMemberId(id: string): id is BandMemberId {
  return VALID_MEMBERS.has(id);
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const rawUnlocked = Array.isArray(parsed.unlockedBandMembers)
      ? parsed.unlockedBandMembers.filter(isValidBandMemberId)
      : [];
    const safeMelodies = Array.isArray(parsed.savedMelodies)
      ? parsed.savedMelodies.map((melody) => ({
          ...melody,
          activeMembers: Array.isArray(melody.activeMembers)
            ? melody.activeMembers.filter(isValidBandMemberId)
            : (['zorro', 'oso', 'ranita', 'gatito'] as BandMemberId[]),
        }))
      : [];
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedInstruments: Array.isArray(parsed.unlockedInstruments)
        ? Array.from(new Set([...DEFAULT_PROGRESS.unlockedInstruments, ...parsed.unlockedInstruments]))
        : [...DEFAULT_PROGRESS.unlockedInstruments],
      unlockedBandMembers: Array.from(new Set([...DEFAULT_PROGRESS.unlockedBandMembers, ...rawUnlocked])),
      unlockedBackdrops: Array.isArray(parsed.unlockedBackdrops)
        ? Array.from(new Set([...DEFAULT_PROGRESS.unlockedBackdrops, ...parsed.unlockedBackdrops]))
        : [...DEFAULT_PROGRESS.unlockedBackdrops],
      unlockedAccessories: Array.isArray(parsed.unlockedAccessories)
        ? Array.from(new Set([...DEFAULT_PROGRESS.unlockedAccessories, ...parsed.unlockedAccessories]))
        : [...DEFAULT_PROGRESS.unlockedAccessories],
      completedSongs: Array.isArray(parsed.completedSongs) ? parsed.completedSongs : [],
      purchasedPacks: Array.isArray(parsed.purchasedPacks) ? parsed.purchasedPacks : [],
      savedMelodies: safeMelodies,
      language: parsed.language ?? DEFAULT_PROGRESS.language,
      country: parsed.country ?? DEFAULT_PROGRESS.country,
      lastChestClaimDate: typeof parsed.lastChestClaimDate === 'string' ? parsed.lastChestClaimDate : null,
      chestStreak: typeof parsed.chestStreak === 'number' ? parsed.chestStreak : 0,
      maxVolume:
        typeof parsed.maxVolume === 'number'
          ? Math.min(1, Math.max(0.2, parsed.maxVolume))
          : DEFAULT_PROGRESS.maxVolume,
      shopDisabled: Boolean(parsed.shopDisabled),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
