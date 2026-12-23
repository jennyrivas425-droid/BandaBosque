import { Check, Lock, Music2, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { INSTRUMENTS, NOTES, SONGS } from '../data/gameData';
import type { InstrumentId, PlayerProgress, SongDef } from '../types/game';
import { InstrumentEmblem, StarGlyph } from './CustomIcons';
import {
  AnimalPianoBoard,
  DrumKitBoard,
  FluteBoard,
  GuitarBoard,
  HarpBoard,
  XylophoneBoard,
} from './RealInstruments';

interface InstrumentStageProps {
  progress: PlayerProgress;
  onNotePlayed: () => void;
  onSongCompleted: (song: SongDef) => void;
  onOpenShop: () => void;
}

interface FloatingNote {
  id: number;
  color: string;
  label: string;
}

export function InstrumentStage({
  progress,
  onNotePlayed,
  onSongCompleted,
  onOpenShop,
}: InstrumentStageProps) {
  const [selectedInstrument, setSelectedInstrument] = useState<InstrumentId>('xilofono');
  const [mode, setMode] = useState<'LIBRE' | 'CANCION'>('LIBRE');
  const [songFilter, setSongFilter] = useState<'Todas' | SongDef['difficulty']>('Todas');
  const [activeSong, setActiveSong] = useState<SongDef>(SONGS[0]);
  const [songStep, setSongStep] = useState(0);
  const [songFinished, setSongFinished] = useState(false);
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const [floatingNotes, setFloatingNotes] = useState<FloatingNote[]>([]);

  const instrumentInfo = INSTRUMENTS.find((i) => i.id === selectedInstrument) ?? INSTRUMENTS[0];
  const isSelectedUnlocked = progress.unlockedInstruments.includes(selectedInstrument);

  const triggerNote = useCallback(
    (noteIdx: number) => {
      const note = NOTES[noteIdx];
      if (!note) return;

      soundEngine.playNote(selectedInstrument, note.freq, noteIdx);
      setActiveKey(noteIdx);
      onNotePlayed();

      const floatId = Date.now() + Math.random();
      setFloatingNotes((prev) => [
        ...prev.slice(-6),
        { id: floatId, color: note.color, label: selectedInstrument === 'tambores' ? note.drumLabel : note.label },
      ]);

      window.setTimeout(() => {
        setActiveKey((prev) => (prev === noteIdx ? null : prev));
      }, 260);

      window.setTimeout(() => {
        setFloatingNotes((prev) => prev.filter((item) => item.id !== floatId));
      }, 850);

      if (mode === 'CANCION' && !songFinished) {
        const expected = activeSong.notes[songStep];
        if (noteIdx === expected) {
          const nextStep = songStep + 1;
          if (nextStep >= activeSong.notes.length) {
            setSongFinished(true);
            setSongStep(nextStep);
            soundEngine.playSuccessFanfare();
            onSongCompleted(activeSong);
          } else {
            setSongStep(nextStep);
          }
        }
      }
    },
    [activeSong, mode, onNotePlayed, onSongCompleted, selectedInstrument, songFinished, songStep]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = ['1', '2', '3', '4', '5', '6', '7', '8'].indexOf(e.key);
      if (idx !== -1) {
        triggerNote(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerNote]);

  const handleSelectInstrument = (id: InstrumentId) => {
    soundEngine.playPop();
    setSelectedInstrument(id);
  };

  const handleSelectSong = (song: SongDef) => {
    soundEngine.playPop();
    setActiveSong(song);
    setSongStep(0);
    setSongFinished(false);
    setMode('CANCION');
  };

  const resetSong = () => {
    soundEngine.playPop();
    setSongStep(0);
    setSongFinished(false);
  };

  const targetNoteIndex = mode === 'CANCION' && !songFinished ? activeSong.notes[songStep] : null;

  const renderRealInstrument = () => {
    const props = { activeKey, targetNoteIndex, onPlay: triggerNote };
    switch (selectedInstrument) {
      case 'tambores':
        return <DrumKitBoard {...props} />;
      case 'piano':
        return <AnimalPianoBoard {...props} />;
      case 'guitarra':
        return <GuitarBoard {...props} />;
      case 'flauta':
        return <FluteBoard {...props} />;
      case 'arpa':
        return <HarpBoard {...props} />;
      default:
        return <XylophoneBoard {...props} />;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#6E5444]">
            <span>Estudio Musical</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#4B3224]">{progress.stars} estrellas</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#4B3224] sm:text-4xl">
            {instrumentInfo.name}
          </h1>
        </div>

        {/* Mode Segmented Toggle */}
        <div className="inline-flex rounded-2xl border-2 border-[#EBDAB9] bg-[#FFFDF7] p-1 shadow-xs">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setMode('LIBRE');
            }}
            className={`rounded-xl px-4 py-2 font-display text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
              mode === 'LIBRE'
                ? 'bg-[#FF6B6B] text-white shadow-xs'
                : 'text-[#6E5444] hover:text-[#4B3224]'
            }`}
          >
            Juego libre
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setMode('CANCION');
              setSongStep(0);
              setSongFinished(false);
            }}
            className={`rounded-xl px-4 py-2 font-display text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
              mode === 'CANCION'
                ? 'bg-[#43A4EB] text-white shadow-xs'
                : 'text-[#6E5444] hover:text-[#4B3224]'
            }`}
          >
            Tocar canción
          </button>
        </div>
      </div>

      {/* Cute Themed Instrument Picker Tabs */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {INSTRUMENTS.map((inst) => {
          const unlocked = progress.unlockedInstruments.includes(inst.id);
          const selected = selectedInstrument === inst.id;
          return (
            <button
              key={inst.id}
              type="button"
              onClick={() => handleSelectInstrument(inst.id)}
              className={`relative flex min-h-[90px] flex-col items-center justify-center gap-1.5 rounded-3xl border-[3px] px-3 py-3 text-center transition-transform ${
                selected
                  ? '-translate-y-1 bg-white shadow-[0_6px_0_rgba(75,50,36,0.16)]'
                  : 'border-[#F0E2C6] bg-[#FFFDF7]/90 hover:-translate-y-0.5 hover:bg-white shadow-[0_3px_0_#E3D0AB]'
              }`}
              style={selected ? { borderColor: inst.accentColor } : undefined}
            >
              <InstrumentEmblem id={inst.id} color={inst.accentColor} className="h-9 w-9" />
              <span className="font-display text-sm font-bold text-[#4B3224] whitespace-nowrap sm:text-base">
                {inst.name}
              </span>
              {!unlocked && (
                <span className="absolute right-2.5 top-2.5 text-[#8C705C]" title="Bloqueado">
                  <Lock className="h-4 w-4" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Locked Instrument Friendly Banner */}
      {!isSelectedUnlocked && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-3xl border-[3px] border-[#FFCC4D] bg-[#FFF7DC] px-6 py-4 shadow-sm sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-[#4B3224]">
              ¡Desbloquea {instrumentInfo.name}!
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-[#6E5444]">
              Consíguela con <strong className="tabular-nums text-[#4B3224]">{instrumentInfo.starCost} estrellas</strong> o en la Tienda (${instrumentInfo.priceUsd.toFixed(2)} USD).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenShop}
            className="btn-toy-sun flex min-h-11 items-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>Ir a la Tienda</span>
          </button>
        </div>
      )}

      {/* Guided Song Selector */}
      {mode === 'CANCION' && (
        <div className="storybook-card mt-5 rounded-3xl p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['Todas', 'Fácil', 'Normal', 'Desafío'] as const).map((cat) => {
                const count =
                  cat === 'Todas'
                    ? SONGS.length
                    : SONGS.filter((s) => s.difficulty === cat).length;
                const active = songFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setSongFilter(cat);
                    }}
                    className={`rounded-xl px-3 py-1.5 font-display text-xs font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#43A4EB] text-white'
                        : 'bg-[#FFF4DF] text-[#6E5444] hover:text-[#4B3224]'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetSong}
              className="flex items-center gap-1.5 font-display text-sm font-semibold text-[#6E5444] hover:text-[#4B3224] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reiniciar</span>
            </button>
          </div>

          <div className="flex max-h-40 flex-wrap items-center gap-2 overflow-y-auto pr-1">
            {SONGS.filter((s) => songFilter === 'Todas' || s.difficulty === songFilter).map(
              (song) => {
                const isSelected = activeSong.id === song.id;
                const done = progress.completedSongs.includes(song.id);
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleSelectSong(song)}
                    className={`flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-1.5 font-display text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                      isSelected
                        ? 'border-[#F25C54] bg-[#FFEBE9] text-[#4B3224]'
                        : 'border-[#EBDAB9] bg-[#FFFDF7] text-[#6E5444] hover:text-[#4B3224]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5 text-[#2FA660]" />}
                    <span>{song.title}</span>
                    <span className="tabular-nums text-[11px] font-bold text-[#B87A0B]">
                      +{song.starsReward}⭐
                    </span>
                  </button>
                );
              }
            )}
          </div>

          {songFinished ? (
            <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border-2 border-[#45C47B] bg-[#E8FAF0] px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <StarGlyph className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-display text-xl font-bold text-[#1D7A43]">
                    ¡Bravo! Tocaste {activeSong.title}
                  </p>
                  <p className="text-sm font-bold text-[#259153]">
                    Ganaste {activeSong.starsReward} estrellas doradas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetSong}
                className="btn-toy-meadow rounded-2xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap shrink-0"
              >
                Tocar otra vez
              </button>
            </div>
          ) : (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm font-bold text-[#6E5444]">
                <span>
                  Toca la nota que brilla:{' '}
                  <strong className="text-[#4B3224]">
                    {selectedInstrument === 'tambores'
                      ? NOTES[activeSong.notes[songStep]].drumLabel
                      : NOTES[activeSong.notes[songStep]].label}
                  </strong>
                </span>
                <span className="tabular-nums">
                  {songStep}/{activeSong.notes.length} notas
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {activeSong.notes.map((nIdx, i) => {
                  const note = NOTES[nIdx];
                  const completed = i < songStep;
                  const current = i === songStep;
                  return (
                    <span
                      key={i}
                      className={`inline-flex h-10 min-w-10 items-center justify-center rounded-2xl px-2.5 font-display text-sm font-bold transition-transform ${
                        completed
                          ? 'bg-[#E8FAF0] text-[#1D7A43] opacity-65'
                          : current
                          ? 'animate-target-pulse text-white shadow-sm'
                          : 'bg-[#FFF3DC] text-[#6E5444]'
                      }`}
                      style={current ? { backgroundColor: note.color } : undefined}
                    >
                      {note.label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Authentic Playable Instrument Surface */}
      <section className="storybook-card relative mt-6 overflow-hidden rounded-[2.5rem] px-4 py-6 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-around" aria-hidden="true">
          {floatingNotes.map((fn) => (
            <span
              key={fn.id}
              className="animate-float-note inline-flex items-center gap-1 rounded-2xl border-2 border-white bg-[#FFFDF7] px-3 py-1 font-display text-sm font-bold shadow-md"
              style={{ color: fn.color }}
            >
              <Music2 className="h-4 w-4" />
              {fn.label}
            </span>
          ))}
        </div>

        {renderRealInstrument()}

        <p className="mt-4 text-center text-sm font-semibold text-[#6E5444]">
          {isSelectedUnlocked
            ? `${instrumentInfo.shortDesc} · También puedes tocar con las teclas del 1 al 8.`
            : `${instrumentInfo.shortDesc} · Estás escuchando el sonido real. Desbloquéala en la Tienda para tus canciones.`}
        </p>
      </section>
    </div>
  );
}
