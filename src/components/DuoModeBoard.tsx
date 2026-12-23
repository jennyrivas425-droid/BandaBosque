import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { INSTRUMENTS, NOTES } from '../data/gameData';
import type { InstrumentId } from '../types/game';
import { InstrumentEmblem } from './CustomIcons';

interface DuoModeBoardProps {
  onNotePlayed?: () => void;
}

const DUO_NOTE_INDICES = [0, 2, 4, 7];

interface PlayerLaneProps {
  playerNumber: 1 | 2;
  accentHex: string;
  surfaceBg: string;
  instrument: InstrumentId;
  onSelectInstrument: (id: InstrumentId) => void;
  onNotePlayed?: () => void;
}

function PlayerLane({
  playerNumber,
  accentHex,
  surfaceBg,
  instrument,
  onSelectInstrument,
  onNotePlayed,
}: PlayerLaneProps) {
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const isDrums = instrument === 'tambores';

  const handleHit = (noteIdx: number) => {
    const note = NOTES[noteIdx];
    if (instrument === 'guitarra') {
      soundEngine.playGuitarChord(noteIdx, 0.34);
    } else if (instrument === 'arpa') {
      soundEngine.playHarpArpeggio(noteIdx, 0.32);
    } else {
      soundEngine.playNote(instrument, note.freq, noteIdx, 0.38);
    }

    setActiveNote(noteIdx);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setActiveNote(null), 190);
    onNotePlayed?.();
  };

  return (
    <section
      className="storybook-card flex flex-col gap-4 rounded-[2rem] p-4 sm:p-5"
      style={{ backgroundColor: surfaceBg }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-white font-display text-base font-bold text-white shadow-xs"
            style={{ backgroundColor: accentHex }}
          >
            {playerNumber}
          </span>
          <h2 className="font-display text-2xl font-bold text-[#4B3224]">
            Jugador {playerNumber}
          </h2>
        </div>

        <span className="text-xs font-bold text-[#6E5444]">
          {INSTRUMENTS.find((i) => i.id === instrument)?.name}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
        {INSTRUMENTS.map((inst) => {
          const selected = instrument === inst.id;
          return (
            <button
              key={inst.id}
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onSelectInstrument(inst.id);
              }}
              aria-label={`Jugador ${playerNumber}: elegir ${inst.name}`}
              title={inst.name}
              className={`flex min-h-12 flex-col items-center justify-center rounded-2xl border-2 p-2 transition-all ${
                selected
                  ? 'border-[#4B3224] bg-white shadow-sm'
                  : 'border-white/80 bg-white/65 hover:bg-white'
              }`}
            >
              <InstrumentEmblem id={inst.id} color={inst.accentColor} className="h-6 w-6" />
              <span className="mt-1 max-w-full truncate font-display text-[10px] font-bold text-[#4B3224]">
                {inst.name.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4">
        {DUO_NOTE_INDICES.map((noteIdx) => {
          const note = NOTES[noteIdx];
          const isLit = activeNote === noteIdx;
          return (
            <button
              key={noteIdx}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handleHit(noteIdx);
              }}
              className={`flex min-h-28 touch-none flex-col items-center justify-center gap-1 rounded-[2rem] border-[4px] border-white text-white select-none transition-transform sm:min-h-36 ${
                isLit ? 'scale-95 brightness-110 ring-4 ring-[#FFDE59]' : 'active:scale-95'
              }`}
              style={{
                background: `linear-gradient(180deg, ${note.color} 0%, ${note.darkColor} 100%)`,
                boxShadow: isLit ? `0 3px 0 ${note.darkColor}` : `0 9px 0 ${note.darkColor}`,
              }}
            >
              <span className="font-display text-3xl font-bold sm:text-4xl">
                {isDrums ? note.drumLabel : note.label}
              </span>
              <span className="font-display text-sm font-semibold opacity-95">
                {isDrums ? 'Ritmo' : note.animalLabel}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function DuoModeBoard({ onNotePlayed }: DuoModeBoardProps) {
  const [p1Instrument, setP1Instrument] = useState<InstrumentId>('xilofono');
  const [p2Instrument, setP2Instrument] = useState<InstrumentId>('tambores');

  return (
    <div className="mt-6 space-y-4">
      <div className="storybook-card rounded-3xl px-5 py-3.5 text-center sm:text-left">
        <p className="font-display text-lg font-bold text-[#4B3224]">
          ¡Toca en equipo con dos manos o en tablet!
        </p>
        <p className="text-sm font-semibold text-[#6E5444]">
          Cada jugador elige su instrumento y pulsa sus 4 notas al mismo tiempo.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <PlayerLane
          playerNumber={1}
          accentHex="#FF6B6B"
          surfaceBg="#FFF2EF"
          instrument={p1Instrument}
          onSelectInstrument={setP1Instrument}
          onNotePlayed={onNotePlayed}
        />
        <PlayerLane
          playerNumber={2}
          accentHex="#43A4EB"
          surfaceBg="#EFF7FF"
          instrument={p2Instrument}
          onSelectInstrument={setP2Instrument}
          onNotePlayed={onNotePlayed}
        />
      </div>
    </div>
  );
}
