export type GameView = 'TITLE' | 'INSTRUMENTS' | 'MELODY_GAME' | 'BAND_STAGE' | 'SHOP';

export type InstrumentId = 'xilofono' | 'tambores' | 'piano' | 'guitarra' | 'flauta' | 'arpa';

export type BackdropId = 'bosque' | 'estrellas' | 'arcoiris';

export type AccessoryId = 'ninguno' | 'corona' | 'fiesta' | 'gafas';

export type BandMemberId =
  | 'zorro'
  | 'oso'
  | 'ranita'
  | 'gatito'
  | 'mapache'
  | 'conejita'
  | 'buho'
  | 'ardilla'
  | 'ciervo'
  | 'pinguino';

export type LanguageCode = 'es' | 'en' | 'pt' | 'fr' | 'de' | 'it' | 'ja' | 'zh';

export type CountryCode =
  | 'US'
  | 'EC'
  | 'MX'
  | 'CO'
  | 'AR'
  | 'CL'
  | 'PE'
  | 'ES'
  | 'BR'
  | 'GB'
  | 'CA'
  | 'JP'
  | 'CN'
  | 'KR';

export interface NoteDef {
  id: number; // 0..7
  label: string;
  drumLabel: string;
  animalLabel: string;
  keyHint: string;
  freq: number;
  color: string;
  darkColor: string;
}

export interface InstrumentDef {
  id: InstrumentId;
  name: string;
  shortDesc: string;
  isFree: boolean;
  starCost: number;
  priceUsd: number;
  accentColor: string;
}

export interface SongDef {
  id: string;
  title: string;
  difficulty: 'Fácil' | 'Normal' | 'Desafío';
  starsReward: number;
  notes: number[];
}

export interface BandMemberDef {
  id: BandMemberId;
  name: string;
  role: string;
  image: string;
  isFree: boolean;
  unlockLevel: number;
  starCost: number;
  priceUsd: number;
  accentColor: string;
}

export interface BackdropDef {
  id: BackdropId;
  name: string;
  isFree: boolean;
  starCost: number;
  image?: string;
}

export interface AccessoryDef {
  id: AccessoryId;
  name: string;
  isFree: boolean;
  starCost: number;
}

export interface ShopPackDef {
  id:
    | 'pack_instrumentos'
    | 'pack_escenario'
    | 'pack_completo'
    | 'pack_cumpleanos'
    | 'pack_navidad'
    | 'pack_primavera';
  name: string;
  description: string;
  priceUsd: number;
  accentColor: string;
  includesText: string[];
  seasonal?: boolean;
}

export interface CustomTrack {
  instrument: InstrumentId;
  pattern: (number | null)[];
}

export type CustomBandState = Record<BandMemberId, CustomTrack>;

export interface SavedMelody {
  id: string;
  name: string;
  createdAt: string;
  activeMembers: BandMemberId[];
  tracks: CustomBandState;
}

export interface PlayerProgress {
  stars: number;
  totalNotesPlayed: number;
  bestMelodyStreak: number;
  unlockedInstruments: InstrumentId[];
  unlockedBandMembers: BandMemberId[];
  unlockedBackdrops: BackdropId[];
  unlockedAccessories: AccessoryId[];
  completedSongs: string[];
  activeBackdrop: BackdropId;
  activeAccessory: AccessoryId;
  soundEnabled: boolean;
  purchasedPacks: string[];
  language: LanguageCode;
  country: CountryCode;
  savedMelodies: SavedMelody[];
  lastChestClaimDate: string | null;
  chestStreak: number;
  maxVolume: number; // 0.2 .. 1.0
  shopDisabled: boolean;
}
