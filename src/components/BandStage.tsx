import { BookmarkPlus, ListMusic, Lock, Music2, Play, Sparkles, Square, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ACCESSORIES, BACKDROPS, BAND_MEMBERS, INSTRUMENTS, NOTES } from '../data/gameData';
import { TRANSLATIONS } from '../data/i18n';
import type {
  AccessoryId,
  BackdropId,
  BandMemberId,
  CustomBandState,
  InstrumentId,
  PlayerProgress,
  SavedMelody,
} from '../types/game';
import { getLevelInfo } from '../utils/levels';
import { AccessoryOverlay, BandAnimalAvatar, InstrumentEmblem } from './CustomIcons';

interface BandStageProps {
  progress: PlayerProgress;
  onChangeBackdrop: (id: BackdropId) => void;
  onChangeAccessory: (id: AccessoryId) => void;
  onSaveMelody: (melody: SavedMelody) => void;
  onDeleteMelody: (id: string) => void;
  onOpenShop: () => void;
}

const DEFAULT_CUSTOM_BAND: CustomBandState = {
  zorro: { instrument: 'guitarra', pattern: [0, null, 2, null, 4, null, 2, null] },
  oso: { instrument: 'tambores', pattern: [0, null, null, null, 0, null, 5, null] },
  ranita: { instrument: 'guitarra', pattern: [null, 2, null, 4, null, 2, null, 0] },
  gatito: { instrument: 'piano', pattern: [0, 2, 4, 2, 5, 4, 2, 0] },
  mapache: { instrument: 'flauta', pattern: [4, null, 5, null, 4, 2, 0, null] },
  conejita: { instrument: 'arpa', pattern: [0, null, 4, null, 7, null, 4, null] },
  buho: { instrument: 'xilofono', pattern: [4, 2, null, 5, 4, null, 2, null] },
  ardilla: { instrument: 'tambores', pattern: [null, 2, null, 2, null, 3, null, 2] },
  ciervo: { instrument: 'guitarra', pattern: [0, null, null, 3, null, null, 4, null] },
  pinguino: { instrument: 'piano', pattern: [null, 4, null, 5, null, 7, null, 4] },
};

const EMPTY_EXTRA_TRACKS: Pick<
  CustomBandState,
  'conejita' | 'buho' | 'ardilla' | 'ciervo' | 'pinguino'
> = {
  conejita: { instrument: 'arpa', pattern: [0, null, 2, null, 4, null, 2, null] },
  buho: { instrument: 'xilofono', pattern: [null, 4, null, 2, null, 5, null, 4] },
  ardilla: { instrument: 'tambores', pattern: [null, 2, null, 2, null, 2, null, 3] },
  ciervo: { instrument: 'guitarra', pattern: [0, null, null, null, 4, null, null, null] },
  pinguino: { instrument: 'piano', pattern: [null, null, 4, null, null, null, 7, null] },
};

const PRESET_SONGS: { id: string; name: string; tracks: CustomBandState }[] = [
  { id: 'fiesta', name: 'Fiesta del Bosque', tracks: DEFAULT_CUSTOM_BAND },
  {
    id: 'estrellita',
    name: 'Estrellita',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [0, null, null, null, 3, null, 0, null] },
      oso: { instrument: 'tambores', pattern: [0, null, null, null, 0, null, null, null] },
      ranita: { instrument: 'arpa', pattern: [0, null, 2, null, 4, null, 7, null] },
      gatito: { instrument: 'piano', pattern: [0, 0, 4, 4, 5, 5, 4, null] },
      mapache: { instrument: 'flauta', pattern: [null, null, null, null, 3, 3, 2, null] },
    },
  },
  {
    id: 'alegria',
    name: 'Alegría',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [2, null, 4, null, 0, null, 4, null] },
      oso: { instrument: 'tambores', pattern: [0, null, 4, null, 0, null, 5, null] },
      ranita: { instrument: 'arpa', pattern: [2, null, null, 4, null, null, 7, null] },
      gatito: { instrument: 'xilofono', pattern: [2, 2, 3, 4, 4, 3, 2, 1] },
      mapache: { instrument: 'flauta', pattern: [0, null, 1, null, 2, null, 4, null] },
    },
  },
  {
    id: 'pollitos',
    name: 'Los Pollitos',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [0, null, 2, null, 3, null, 4, null] },
      oso: { instrument: 'tambores', pattern: [0, null, 1, null, 0, null, 2, null] },
      ranita: { instrument: 'xilofono', pattern: [0, 1, 2, 3, 4, 4, 5, 5] },
      gatito: { instrument: 'piano', pattern: [0, null, 4, null, 5, null, 4, null] },
      mapache: { instrument: 'flauta', pattern: [null, 2, null, 4, null, 3, null, 2] },
      conejita: { instrument: 'arpa', pattern: [0, null, 4, null, 2, null, 0, null] },
    },
  },
  {
    id: 'arroz',
    name: 'Arroz con Leche',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [0, null, 4, null, 3, null, 4, null] },
      oso: { instrument: 'tambores', pattern: [0, null, null, 1, 0, null, 3, null] },
      ranita: { instrument: 'piano', pattern: [0, 4, 4, 5, 4, 2, 4, 4] },
      gatito: { instrument: 'arpa', pattern: [4, null, 2, null, 0, null, 2, null] },
      mapache: { instrument: 'flauta', pattern: [4, null, 5, 4, 3, 2, 1, 0] },
      buho: { instrument: 'xilofono', pattern: [0, null, 2, null, 4, null, 2, null] },
    },
  },
  {
    id: 'campanas',
    name: 'Campanas',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [0, null, 0, null, 3, null, 4, null] },
      oso: { instrument: 'tambores', pattern: [0, 2, 0, 2, 0, 2, 5, 6] },
      ranita: { instrument: 'xilofono', pattern: [2, 2, 2, null, 2, 2, 2, null] },
      gatito: { instrument: 'piano', pattern: [2, null, 4, 0, 1, 2, null, null] },
      mapache: { instrument: 'flauta', pattern: [null, null, 4, null, 3, null, 2, null] },
      conejita: { instrument: 'arpa', pattern: [7, null, 4, null, 2, null, 0, null] },
      pinguino: { instrument: 'piano', pattern: [4, null, 7, null, 4, null, 2, null] },
    },
  },
  {
    id: 'cumbia',
    name: 'Cumbia del Claro',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [0, null, 0, null, 4, null, 4, null] },
      oso: { instrument: 'tambores', pattern: [0, 2, 1, 2, 0, 2, 3, 2] },
      ranita: { instrument: 'xilofono', pattern: [0, 2, 4, 2, 5, 4, 2, 4] },
      gatito: { instrument: 'piano', pattern: [null, 0, null, 4, null, 5, null, 4] },
      mapache: { instrument: 'flauta', pattern: [7, null, 5, 4, 2, null, 4, 5] },
      ardilla: { instrument: 'tambores', pattern: [null, 2, 2, null, null, 2, 2, 3] },
    },
  },
  {
    id: 'marcha',
    name: 'Marcha Real',
    tracks: {
      ...EMPTY_EXTRA_TRACKS,
      zorro: { instrument: 'guitarra', pattern: [0, null, 2, 3, 4, null, 2, 0] },
      oso: { instrument: 'tambores', pattern: [0, 5, 0, 5, 0, 5, 0, 7] },
      ranita: { instrument: 'arpa', pattern: [0, 2, 4, 7, 4, 2, 0, null] },
      gatito: { instrument: 'piano', pattern: [0, 2, 3, 4, 0, 2, 3, 4] },
      mapache: { instrument: 'flauta', pattern: [4, 5, 7, 5, 4, 2, 4, null] },
      ciervo: { instrument: 'guitarra', pattern: [0, null, 4, null, 5, null, 4, null] },
    },
  },
];

export function BandStage({
  progress,
  onChangeBackdrop,
  onChangeAccessory,
  onSaveMelody,
  onDeleteMelody,
  onOpenShop,
}: BandStageProps) {
  const t = TRANSLATIONS[progress.language];
  const [activeMembers, setActiveMembers] = useState<BandMemberId[]>(['zorro', 'oso', 'ranita', 'gatito']);
  const [selectedArtist, setSelectedArtist] = useState<BandMemberId>('ranita');
  const [selectedNoteBrush, setSelectedNoteBrush] = useState<number>(0);
  const [customBand, setCustomBand] = useState<CustomBandState>(DEFAULT_CUSTOM_BAND);
  const [melodyName, setMelodyName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);

  const customBandRef = useRef(customBand);
  const activeMembersRef = useRef(activeMembers);

  useEffect(() => {
    customBandRef.current = customBand;
  }, [customBand]);

  useEffect(() => {
    activeMembersRef.current = activeMembers;
  }, [activeMembers]);

  useEffect(() => {
    if (!isPlaying) {
      soundEngine.stopBandLoop();
      return;
    }

    soundEngine.stopBandLoop();
    let step = 0;
    const playStep = () => {
      const beat = step % 8;
      setCurrentBeat(beat);
      const band = customBandRef.current;
      const members = activeMembersRef.current;

      members.forEach((memberId) => {
        const track = band[memberId];
        if (!track) return;
        const noteIdx = track.pattern[beat];
        if (noteIdx === null || noteIdx === undefined) return;
        const noteDef = NOTES[noteIdx];
        if (!noteDef) return;

        if (track.instrument === 'guitarra' && beat % 2 === 0) {
          soundEngine.playGuitarChord(noteIdx, 0.2);
        } else {
          soundEngine.playNote(track.instrument, noteDef.freq, noteIdx, 0.28);
        }
      });

      step++;
    };

    playStep();
    const timer = window.setInterval(playStep, 430);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeMembers]);

  const handleSelectArtist = (id: BandMemberId) => {
    if (!progress.unlockedBandMembers.includes(id)) {
      soundEngine.playPop();
      onOpenShop();
      return;
    }
    soundEngine.playPop();
    setSelectedArtist(id);
    if (!activeMembers.includes(id)) {
      setActiveMembers((prev) => [...prev, id]);
    }
  };

  const toggleMemberActive = (id: BandMemberId) => {
    if (!progress.unlockedBandMembers.includes(id)) {
      onOpenShop();
      return;
    }
    soundEngine.playPop();
    setActiveMembers((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((m) => m !== id) : [...prev, id];
      if (next.length === 0) setIsPlaying(false);
      return next;
    });
  };

  const assignInstrument = (memberId: BandMemberId, instrument: InstrumentId) => {
    soundEngine.playNote(instrument, NOTES[selectedNoteBrush].freq, selectedNoteBrush, 0.3);
    setCustomBand((prev) => ({
      ...prev,
      [memberId]: {
        ...prev[memberId],
        instrument,
      },
    }));
    if (!activeMembers.includes(memberId) && progress.unlockedBandMembers.includes(memberId)) {
      setActiveMembers((prev) => [...prev, memberId]);
    }
  };

  const toggleBeatCell = (memberId: BandMemberId, beatIdx: number) => {
    const track = customBand[memberId];
    const currentVal = track.pattern[beatIdx];
    const nextVal = currentVal === selectedNoteBrush ? null : selectedNoteBrush;

    if (nextVal !== null) {
      soundEngine.playNote(track.instrument, NOTES[nextVal].freq, nextVal, 0.34);
    } else {
      soundEngine.playPop();
    }

    setCustomBand((prev) => ({
      ...prev,
      [memberId]: {
        ...prev[memberId],
        pattern: prev[memberId].pattern.map((v, i) => (i === beatIdx ? nextVal : v)),
      },
    }));

    if (!activeMembers.includes(memberId) && progress.unlockedBandMembers.includes(memberId)) {
      setActiveMembers((prev) => [...prev, memberId]);
    }
  };

  const clearTrack = (memberId: BandMemberId) => {
    soundEngine.playPop();
    setCustomBand((prev) => ({
      ...prev,
      [memberId]: {
        ...prev[memberId],
        pattern: [null, null, null, null, null, null, null, null],
      },
    }));
  };

  const loadPreset = (presetId: string) => {
    const found = PRESET_SONGS.find((p) => p.id === presetId);
    if (!found) return;
    soundEngine.playPop();
    setCustomBand(found.tracks);
    setActiveMembers(BAND_MEMBERS.filter((m) => progress.unlockedBandMembers.includes(m.id)).map((m) => m.id));
    setIsPlaying(true);
  };

  const handleSaveToPlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = melodyName.trim() || `Melodía #${progress.savedMelodies.length + 1}`;
    const newMelody: SavedMelody = {
      id: `melody_${Date.now()}`,
      name: cleanName,
      createdAt: new Date().toLocaleDateString(),
      activeMembers: [...activeMembers],
      tracks: JSON.parse(JSON.stringify(customBand)) as CustomBandState,
    };
    soundEngine.playSuccessFanfare();
    onSaveMelody(newMelody);
    setMelodyName('');
  };

  const handleLoadSavedMelody = (melody: SavedMelody) => {
    soundEngine.playPop();
    const mergedTracks: CustomBandState = {
      ...DEFAULT_CUSTOM_BAND,
      ...(JSON.parse(JSON.stringify(melody.tracks)) as Partial<CustomBandState>),
    };
    setCustomBand(mergedTracks);
    const validMembers = melody.activeMembers.filter(
      (m) => BAND_MEMBERS.some((bm) => bm.id === m) && progress.unlockedBandMembers.includes(m)
    );
    setActiveMembers(validMembers.length > 0 ? validMembers : ['zorro', 'oso']);
    setIsPlaying(true);
  };

  const selectedMemberInfo = BAND_MEMBERS.find((m) => m.id === selectedArtist) ?? BAND_MEMBERS[0];
  const selectedTrack = customBand[selectedArtist] ?? DEFAULT_CUSTOM_BAND[selectedArtist] ?? DEFAULT_CUSTOM_BAND.zorro;
  const activeBackdropDef = BACKDROPS.find((b) => b.id === progress.activeBackdrop) ?? BACKDROPS[0];
  const levelInfo = getLevelInfo(progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#6E5444]">
            <span>Auditorio Musical del Bosque</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#4B3224]">
              {activeMembers.length} en escena
            </span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#4B3224] sm:text-4xl">
            {t.bandCardTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            if (activeMembers.length === 0) {
              setActiveMembers(['zorro', 'oso', 'ranita', 'gatito']);
              setIsPlaying(true);
            } else {
              setIsPlaying((prev) => !prev);
            }
          }}
          className={`flex min-h-12 items-center gap-2 rounded-2xl px-6 py-2.5 font-display text-base font-bold whitespace-nowrap shrink-0 ${
            isPlaying ? 'btn-toy-coral' : 'btn-toy-meadow'
          }`}
        >
          {isPlaying ? (
            <>
              <Square className="h-4 w-4 fill-current" />
              <span>{t.stopBand}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>{t.playBand}</span>
            </>
          )}
        </button>
      </div>

      {/* Level Progress Banner */}
      <section className="storybook-card mt-5 flex flex-col gap-3 rounded-[2rem] bg-gradient-to-r from-[#FFF8E2] via-[#FFFDF7] to-[#EBF7FF] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-white bg-[#43A4EB] font-display text-white shadow-[0_4px_0_#277EC2]">
            <span className="text-[10px] font-bold leading-none opacity-90">NV</span>
            <span className="tabular-nums text-2xl font-bold leading-none">{levelInfo.level}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-display text-base font-bold text-[#4B3224]">
              <span>Nivel {levelInfo.level} del Bosque</span>
              <span className="tabular-nums text-xs font-bold text-[#6E5444]">
                ({levelInfo.xp} pts)
              </span>
            </div>
            <p className="text-xs font-semibold text-[#6E5444] sm:text-sm">
              {levelInfo.nextAnimal
                ? `Próximo animal en Nivel ${levelInfo.nextAnimal.unlockLevel}: ${levelInfo.nextAnimal.name}`
                : '¡Todos los animalitos de la banda están desbloqueados!'}
            </p>
            <div className="mt-2 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-[#EBDAB9]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#45C47B] to-[#FFDE59] transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="text-xs font-bold text-[#6E5444] sm:text-right">
          <p className="tabular-nums text-[#4B3224]">
            {progress.unlockedBandMembers.length} / {BAND_MEMBERS.length} animales
          </p>
          <p>Toca, juega o canta para subir de nivel</p>
        </div>
      </section>

      {/* RUSTIC WOODEN FOREST AMPHITHEATER STAGE */}
      <section className="relative mt-6 overflow-hidden rounded-[2.5rem] border-[6px] border-[#6E4425] bg-[#2D1E12] shadow-2xl">
        <div className="relative w-full">
          {activeBackdropDef.image && progress.activeBackdrop === 'bosque' && (
            <img
              src={activeBackdropDef.image}
              alt="Escenario rústico de madera Banda del Bosque con luces cálidas y tocones de árbol"
              referrerPolicy="no-referrer"
              className="animate-hero-alive absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          {progress.activeBackdrop === 'estrellas' && (
            <>
              <img
                src={BACKDROPS[0].image}
                alt="Escenario del bosque de noche"
                referrerPolicy="no-referrer"
                className="animate-hero-alive absolute inset-0 h-full w-full object-cover brightness-50 saturate-75"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#111936]/75 via-[#1F3161]/45 to-transparent" />
            </>
          )}
          {progress.activeBackdrop === 'arcoiris' && (
            <>
              <img
                src={BACKDROPS[0].image}
                alt="Escenario pradera arcoíris"
                referrerPolicy="no-referrer"
                className="animate-hero-alive absolute inset-0 h-full w-full object-cover brightness-105 saturate-125"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#6CC4FF]/35 via-[#FFE9A6]/20 to-transparent" />
            </>
          )}

          <div
            className={`pointer-events-none absolute -top-4 left-[12%] h-[115%] w-40 bg-gradient-to-b from-[#FFF3A1]/50 via-[#FFF3A1]/15 to-transparent blur-sm ${
              isPlaying ? 'animate-spotlight' : 'animate-spotlight opacity-40'
            }`}
            style={{ clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)' }}
            aria-hidden="true"
          />
          <div
            className={`pointer-events-none absolute -top-4 right-[12%] h-[115%] w-40 bg-gradient-to-b from-[#FFE6A1]/50 via-[#FFF3A1]/15 to-transparent blur-sm ${
              isPlaying ? 'animate-spotlight' : 'animate-spotlight opacity-40'
            }`}
            style={{ clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)', animationDelay: '1.4s' }}
            aria-hidden="true"
          />

          {[
            { top: '7%', left: '8%', delay: '0s' },
            { top: '12%', left: '20%', delay: '0.7s' },
            { top: '10%', right: '18%', delay: '1.2s' },
            { top: '8%', right: '7%', delay: '0.4s' },
            { top: '34%', left: '7%', delay: '1.6s' },
            { top: '32%', right: '7%', delay: '0.9s' },
          ].map((sp, i) => (
            <Sparkles
              key={i}
              className="animate-sparkle-twinkle pointer-events-none absolute z-10 h-5 w-5 text-[#FFF4A3] drop-shadow-[0_0_8px_rgba(255,224,102,0.9)]"
              style={{ top: sp.top, left: sp.left, right: sp.right, animationDelay: sp.delay }}
              aria-hidden="true"
            />
          ))}

          {isPlaying &&
            [
              { left: '12%', bottom: '20%', color: '#FF6B6B', delay: '0s' },
              { left: '38%', bottom: '28%', color: '#FFD14D', delay: '0.8s' },
              { left: '62%', bottom: '26%', color: '#4DA6F0', delay: '1.5s' },
              { left: '86%', bottom: '20%', color: '#45C47B', delay: '0.4s' },
            ].map((n, i) => (
              <span
                key={i}
                className="animate-note-drift pointer-events-none absolute z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-white/90 shadow-md"
                style={{ left: n.left, bottom: n.bottom, color: n.color, animationDelay: n.delay }}
                aria-hidden="true"
              >
                <Music2 className="h-4 w-4" />
              </span>
            ))}

          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
              isPlaying && currentBeat % 2 === 0 ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle at 22% 16%, rgba(255,235,150,0.32) 0%, transparent 28%), radial-gradient(circle at 78% 16%, rgba(255,235,150,0.32) 0%, transparent 28%)',
            }}
            aria-hidden="true"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#24150A]/60 to-transparent" aria-hidden="true" />

          {(() => {
            const backRowIds: BandMemberId[] = ['zorro', 'oso', 'ciervo', 'buho', 'pinguino'];
            const frontRowIds: BandMemberId[] = ['ranita', 'gatito', 'mapache', 'conejita', 'ardilla'];

            const renderStageAnimal = (memberId: BandMemberId, idx: number, isBackRow: boolean) => {
              const member = BAND_MEMBERS.find((m) => m.id === memberId);
              if (!member) return null;
              const unlocked = progress.unlockedBandMembers.includes(member.id);
              const onStage = activeMembers.includes(member.id) && unlocked;
              const isSelected = selectedArtist === member.id;
              const memberTrack = customBand[member.id] ?? DEFAULT_CUSTOM_BAND[member.id];
              const assignedInst = memberTrack?.instrument ?? 'xilofono';
              const instDef = INSTRUMENTS.find((i) => i.id === assignedInst) ?? INSTRUMENTS[0];
              const hitNow =
                isPlaying &&
                onStage &&
                memberTrack?.pattern[currentBeat] !== null &&
                memberTrack?.pattern[currentBeat] !== undefined;

              const animDelay = `${idx * 0.35 + (isBackRow ? 0 : 0.2)}s`;

              return (
                <div
                  key={member.id}
                  className="flex flex-col items-center justify-end px-1 sm:px-3"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectArtist(member.id)}
                    className={`group relative flex flex-col items-center transition-transform ${
                      hitNow
                        ? 'scale-110 -translate-y-2'
                        : onStage && isPlaying
                        ? 'animate-band-dance'
                        : onStage
                        ? 'animate-animal-idle hover:scale-105'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ animationDelay: isPlaying ? `${idx * 0.12}s` : animDelay }}
                  >
                    {hitNow && (
                      <span
                        className="animate-float-note pointer-events-none absolute -top-9 z-40 flex items-center gap-0.5 rounded-full border-2 border-white bg-white px-2.5 py-0.5 font-display text-xs font-bold shadow-md"
                        style={{ color: instDef.accentColor }}
                        aria-hidden="true"
                      >
                        <Music2 className="h-3.5 w-3.5" />
                        {NOTES[memberTrack.pattern[currentBeat] ?? 0].label}
                      </span>
                    )}

                    {onStage && progress.activeAccessory !== 'ninguno' && (
                      <AccessoryOverlay
                        id={progress.activeAccessory}
                        className={`absolute z-30 ${
                          progress.activeAccessory === 'gafas'
                            ? 'top-6 w-11 sm:top-9 sm:w-14'
                            : '-top-5 w-11 sm:-top-7 sm:w-14'
                        }`}
                      />
                    )}

                    {onStage && (
                      <>
                        <span
                          className="animate-hand-left pointer-events-none absolute -left-2.5 bottom-12 z-30 h-4 w-5 rounded-full border-2 border-[#4B3224]/75 bg-[#FFE4B8] shadow-sm sm:-left-3 sm:bottom-14 sm:h-5 sm:w-6"
                          style={{
                            transformOrigin: 'right center',
                            animationDuration: isPlaying ? '0.28s' : '0.9s',
                            animationDelay: animDelay,
                          }}
                          aria-hidden="true"
                        />
                        <span
                          className="animate-hand-right pointer-events-none absolute -right-2.5 bottom-12 z-30 h-4 w-5 rounded-full border-2 border-[#4B3224]/75 bg-[#FFE4B8] shadow-sm sm:-right-3 sm:bottom-14 sm:h-5 sm:w-6"
                          style={{
                            transformOrigin: 'left center',
                            animationDuration: isPlaying ? '0.28s' : '0.9s',
                            animationDelay: animDelay,
                          }}
                          aria-hidden="true"
                        />
                      </>
                    )}

                    <div
                      className={`relative flex items-center justify-center overflow-hidden rounded-full border-[4px] bg-[#5C3A21] shadow-[0_8px_20px_rgba(0,0,0,0.45)] ${
                        isBackRow
                          ? 'h-16 w-16 sm:h-24 sm:w-24 lg:h-28 lg:w-28'
                          : 'h-16 w-16 sm:h-22 sm:w-22 lg:h-24 lg:w-24'
                      } ${
                        isSelected
                          ? 'border-[#FFE066] ring-4 ring-[#FF6B6B]'
                          : onStage
                          ? 'border-[#FFF3CC] ring-2 ring-[#C88B3A]/75'
                          : 'border-[#B89B7A]'
                      }`}
                    >
                      <BandAnimalAvatar
                        id={member.id}
                        image={member.image}
                        name={member.name}
                        className={`h-full w-full object-cover object-top ${!unlocked ? 'grayscale opacity-60' : ''}`}
                      />

                      {!unlocked && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-[#2D1E12]/48 text-white">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#4B3224] shadow-sm sm:h-8 sm:w-8">
                            <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </span>
                          <span className="font-display text-[10px] font-bold drop-shadow">
                            Nv. {member.unlockLevel}
                          </span>
                        </div>
                      )}
                    </div>

                    {unlocked && (
                      <div
                        className={`relative z-30 -mt-3.5 flex h-7 w-10 items-center justify-center rounded-2xl border-2 border-[#FFF3CC] bg-[#FFFDF7] shadow-md sm:-mt-4 sm:h-9 sm:w-12 ${
                          onStage ? (isPlaying ? 'animate-instrument-shake' : 'animate-gentle-bob') : ''
                        }`}
                        style={{ animationDelay: animDelay }}
                      >
                        <InstrumentEmblem
                          id={assignedInst}
                          color={instDef.accentColor}
                          className="h-4 w-4 sm:h-6 sm:w-6"
                        />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectArtist(member.id)}
                    className={`mt-1.5 max-w-full rounded-xl border px-2 py-0.5 text-center font-display text-[10px] font-bold leading-tight shadow-sm transition-colors sm:px-2.5 sm:py-1 sm:text-xs ${
                      isSelected
                        ? 'border-[#FFE066] bg-[#FF6B6B] text-white'
                        : 'border-[#C99B62]/70 bg-[#3E2412]/92 text-[#FFF5DD] hover:bg-[#523018]'
                    }`}
                  >
                    {member.name}
                  </button>
                </div>
              );
            };

            return (
              <div className="relative z-20 flex flex-col justify-end gap-4 px-2 pb-6 pt-24 sm:gap-7 sm:px-6 sm:pb-8 sm:pt-32 lg:pt-40">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-3 items-end justify-items-center gap-2 sm:grid-cols-5 sm:gap-4">
                  {backRowIds.map((id, idx) => renderStageAnimal(id, idx, true))}
                </div>

                <div className="mx-auto grid w-full max-w-5xl grid-cols-3 items-end justify-items-center gap-2 sm:grid-cols-5 sm:gap-4">
                  {frontRowIds.map((id, idx) => renderStageAnimal(id, idx, false))}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* CREA TU CANCIÓN & SAVE TO PLAYLIST */}
      <section className="storybook-card mt-6 rounded-[2.5rem] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 overflow-hidden rounded-2xl border-2 border-[#FFDE59] bg-[#FFFBF2] shadow-xs">
              <BandAnimalAvatar
                id={selectedMemberInfo.id}
                image={selectedMemberInfo.image}
                name={selectedMemberInfo.name}
              />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#4B3224]">
                {selectedMemberInfo.name}
              </h2>
              <p className="text-sm font-semibold text-[#6E5444]">
                Asigna su instrumento y toca las notas para inventar su parte
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRESET_SONGS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => loadPreset(preset.id)}
                className="btn-toy-sun flex items-center gap-1.5 rounded-2xl px-3.5 py-2 font-display text-xs font-bold whitespace-nowrap sm:text-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-[#F3E7CF] pt-4">
          <span className="mr-1 font-display text-sm font-bold text-[#6E5444]">1. Animal:</span>
          {BAND_MEMBERS.map((member) => {
            const unlocked = progress.unlockedBandMembers.includes(member.id);
            const selected = selectedArtist === member.id;
            const playingOnStage = activeMembers.includes(member.id);
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => handleSelectArtist(member.id)}
                className={`flex items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 font-display text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                  selected
                    ? 'border-[#FF6B6B] bg-[#FFEBE9] text-[#4B3224]'
                    : unlocked && playingOnStage
                    ? 'border-[#45C47B] bg-[#E8FAF0] text-[#1D7A43]'
                    : 'border-[#EBDAB9] bg-[#FFFDF7] text-[#6E5444]'
                }`}
              >
                {!unlocked && <Lock className="h-3 w-3" />}
                <span>{member.name}</span>
                {!unlocked && (
                  <span className="text-[10px] font-bold opacity-80">Nv.{member.unlockLevel}</span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => toggleMemberActive(selectedArtist)}
            className="ml-auto font-display text-xs font-bold text-[#6E5444] underline hover:text-[#4B3224]"
          >
            {activeMembers.includes(selectedArtist) ? 'Bajar del escenario' : 'Subir al escenario'}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-display text-sm font-bold text-[#6E5444]">2. Instrumento:</span>
          {INSTRUMENTS.map((inst) => {
            const assigned = selectedTrack.instrument === inst.id;
            return (
              <button
                key={inst.id}
                type="button"
                onClick={() => assignInstrument(selectedArtist, inst.id)}
                className={`flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 font-display text-sm font-bold whitespace-nowrap transition-transform ${
                  assigned
                    ? '-translate-y-0.5 bg-white shadow-sm'
                    : 'border-[#EBDAB9] bg-[#FFFDF7] text-[#6E5444] hover:bg-white'
                }`}
                style={assigned ? { borderColor: inst.accentColor, color: '#4B3224' } : undefined}
              >
                <InstrumentEmblem id={inst.id} color={inst.accentColor} className="h-5 w-5" />
                <span>{inst.name}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-display text-sm font-bold text-[#6E5444]">3. Nota:</span>
          {NOTES.map((note, idx) => {
            const picked = selectedNoteBrush === idx;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  setSelectedNoteBrush(idx);
                  soundEngine.playNote(selectedTrack.instrument, note.freq, idx, 0.34);
                }}
                className={`min-h-10 min-w-12 rounded-2xl border-2 px-3 py-1 font-display text-sm font-bold text-white transition-transform ${
                  picked ? 'scale-110 ring-4 ring-[#FFDE59]' : 'opacity-85 hover:opacity-100'
                }`}
                style={{ backgroundColor: note.color, borderColor: '#FFFFFF' }}
              >
                {selectedTrack.instrument === 'tambores' ? note.drumLabel : note.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-3xl border-2 border-[#F0E2C6] bg-[#FFF8E8] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-[#4B3224]">
              4. Notas de {selectedMemberInfo.name}
            </span>
            <button
              type="button"
              onClick={() => clearTrack(selectedArtist)}
              className="flex items-center gap-1 font-display text-xs font-bold text-[#D44848] hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Limpiar</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
            {selectedTrack.pattern.map((cellVal, beatIdx) => {
              const isNow = isPlaying && currentBeat === beatIdx;
              const note = cellVal !== null ? NOTES[cellVal] : null;
              return (
                <button
                  key={beatIdx}
                  type="button"
                  onClick={() => toggleBeatCell(selectedArtist, beatIdx)}
                  className={`flex h-20 flex-col items-center justify-center gap-1 rounded-2xl border-[3px] font-display transition-transform select-none ${
                    isNow ? 'scale-105 ring-4 ring-[#FFDE59]' : 'hover:-translate-y-0.5'
                  }`}
                  style={
                    note
                      ? {
                          backgroundColor: note.color,
                          borderColor: '#FFFFFF',
                          color: '#FFFFFF',
                          boxShadow: `0 4px 0 ${note.darkColor}`,
                        }
                      : {
                          backgroundColor: '#FFFDF7',
                          borderColor: '#EBDAB9',
                          color: '#A88E7B',
                          boxShadow: '0 3px 0 #DFC89F',
                        }
                  }
                >
                  <span className="text-[11px] font-bold opacity-85">{beatIdx + 1}</span>
                  <span className="text-base font-bold">
                    {note
                      ? selectedTrack.instrument === 'tambores'
                        ? note.drumLabel.slice(0, 5)
                        : note.label
                      : '+'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleSaveToPlaylist}
          className="mt-5 flex flex-col gap-3 rounded-3xl border-2 border-[#E8DFCC] bg-[#FFFDF7] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-2.5">
            <BookmarkPlus className="h-5 w-5 shrink-0 text-[#F25C54]" />
            <input
              type="text"
              value={melodyName}
              onChange={(e) => setMelodyName(e.target.value)}
              placeholder={t.saveMelodyPlaceholder}
              maxLength={40}
              className="w-full rounded-xl border-2 border-[#EBDAB9] bg-white px-4 py-2.5 font-display text-sm font-semibold text-[#4B3224] outline-none focus:border-[#F25C54]"
            />
          </div>
          <button
            type="submit"
            className="btn-toy-coral flex min-h-11 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>{t.saveMelodyBtn}</span>
          </button>
        </form>
      </section>

      {/* SAVED MELODIES PLAYLIST */}
      <section className="storybook-card mt-6 rounded-[2.5rem] p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <ListMusic className="h-6 w-6 text-[#3194DE]" />
          <h2 className="font-display text-2xl font-bold text-[#4B3224]">
            {t.myPlaylistTitle} ({progress.savedMelodies.length})
          </h2>
        </div>

        {progress.savedMelodies.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-[#FFF8E8] px-4 py-5 text-center text-sm font-semibold text-[#6E5444]">
            {t.emptyPlaylist}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {progress.savedMelodies.map((melody) => (
              <div
                key={melody.id}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#EBDAB9] bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold text-[#4B3224]">
                    {melody.name}
                  </p>
                  <p className="text-xs font-semibold text-[#6E5444]">
                    {melody.activeMembers.length} animales · {melody.createdAt}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadSavedMelody(melody)}
                    className="btn-toy-meadow flex h-10 w-10 items-center justify-center rounded-xl"
                    title="Reproducir"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      onDeleteMelody(melody.id);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F0E2C6] text-[#D44848] hover:bg-[#FFEBE9]"
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customization Row: Backdrops & Hats */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="storybook-card rounded-[2rem] p-5">
          <h2 className="font-display text-xl font-bold text-[#4B3224]">
            Paisaje del auditorio
          </h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {BACKDROPS.map((bg) => {
              const unlocked = progress.unlockedBackdrops.includes(bg.id);
              const active = progress.activeBackdrop === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    if (unlocked) onChangeBackdrop(bg.id);
                    else onOpenShop();
                  }}
                  className={`flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap ${
                    active ? 'btn-toy-meadow' : 'btn-toy-cream'
                  }`}
                >
                  {!unlocked && <Lock className="h-3.5 w-3.5 opacity-70" />}
                  <span>{bg.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="storybook-card rounded-[2rem] p-5">
          <h2 className="font-display text-xl font-bold text-[#4B3224]">
            Sombrero de la banda
          </h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {ACCESSORIES.map((acc) => {
              const unlocked = progress.unlockedAccessories.includes(acc.id);
              const active = progress.activeAccessory === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    if (unlocked) onChangeAccessory(acc.id);
                    else onOpenShop();
                  }}
                  className={`flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap ${
                    active ? 'btn-toy-coral' : 'btn-toy-cream'
                  }`}
                >
                  {!unlocked && <Lock className="h-3.5 w-3.5 opacity-70" />}
                  <span>{acc.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
