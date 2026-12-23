import { HelpCircle, Play, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { BAND_MEMBERS, INSTRUMENTS, NOTES } from '../data/gameData';
import type { BandMemberDef, InstrumentDef } from '../types/game';
import { InstrumentEmblem, StarGlyph } from './CustomIcons';

interface GuessSoundGameProps {
  onWinRound: (stars: number, newStreak: number) => void;
  bestStreak: number;
}

type QuizPhase = 'IDLE' | 'LISTENING' | 'GUESSING' | 'REVEALED';

interface QuizRound {
  animal: BandMemberDef;
  target: InstrumentDef;
  options: InstrumentDef[];
}

function createRound(): QuizRound {
  const animal = BAND_MEMBERS[Math.floor(Math.random() * BAND_MEMBERS.length)];
  const shuffled = [...INSTRUMENTS].sort(() => Math.random() - 0.5);
  const target = shuffled[0];
  const options = shuffled.slice(0, 4).sort(() => Math.random() - 0.5);
  return { animal, target, options };
}

export function GuessSoundGame({ onWinRound, bestStreak }: GuessSoundGameProps) {
  const [round, setRound] = useState<QuizRound | null>(null);
  const [phase, setPhase] = useState<QuizPhase>('IDLE');
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const playInstrumentPhrase = useCallback(
    (instrument: InstrumentDef) => {
      clearTimers();
      setPhase('LISTENING');

      if (instrument.id === 'guitarra') {
        const chordIndices = [0, 3, 4];
        chordIndices.forEach((idx, i) => {
          const t = window.setTimeout(() => {
            soundEngine.playGuitarChord(idx, 0.34);
          }, 260 + i * 620);
          timersRef.current.push(t);
        });
      } else if (instrument.id === 'arpa') {
        const arpIndices = [0, 4];
        arpIndices.forEach((idx, i) => {
          const t = window.setTimeout(() => {
            soundEngine.playHarpArpeggio(idx, 0.34);
          }, 240 + i * 760);
          timersRef.current.push(t);
        });
      } else if (instrument.id === 'tambores') {
        const hits = [0, 1, 0, 5, 2];
        hits.forEach((idx, i) => {
          const t = window.setTimeout(() => {
            soundEngine.playNote('tambores', NOTES[idx].freq, idx, 0.42);
          }, 220 + i * 330);
          timersRef.current.push(t);
        });
      } else {
        const phrase = [0, 2, 4, 2];
        phrase.forEach((idx, i) => {
          const t = window.setTimeout(() => {
            soundEngine.playNote(instrument.id, NOTES[idx].freq, idx, 0.36);
          }, 240 + i * 420);
          timersRef.current.push(t);
        });
      }

      const endT = window.setTimeout(() => {
        setPhase((curr) => (curr === 'REVEALED' ? 'REVEALED' : 'GUESSING'));
      }, 2100);
      timersRef.current.push(endT);
    },
    [clearTimers]
  );

  const startNextRound = useCallback(() => {
    soundEngine.playPop();
    const next = createRound();
    setRound(next);
    setWrongIds([]);
    playInstrumentPhrase(next.target);
  }, [playInstrumentPhrase]);

  const handleGuess = (chosen: InstrumentDef) => {
    if (!round || (phase !== 'GUESSING' && phase !== 'LISTENING')) return;
    if (wrongIds.includes(chosen.id)) return;

    if (chosen.id === round.target.id) {
      clearTimers();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setPhase('REVEALED');
      soundEngine.playSuccessFanfare();
      onWinRound(5, nextStreak);
    } else {
      soundEngine.playGentleOops();
      setStreak(0);
      setWrongIds((prev) => [...prev, chosen.id]);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="storybook-card flex flex-col items-center justify-between gap-6 rounded-[2rem] p-6 sm:flex-row">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b from-[#6ED08A] to-[#2F9A58] shadow-lg sm:h-40 sm:w-40">
            {phase === 'REVEALED' && round ? (
              <img
                src={round.animal.image}
                alt={`${round.animal.name} tocando ${round.target.name}`}
                referrerPolicy="no-referrer"
                className="animate-band-dance h-full w-full object-cover object-top"
              />
            ) : (
              <div
                className={`flex flex-col items-center justify-center text-white ${
                  phase === 'LISTENING' ? 'animate-band-dance' : 'animate-animal-idle'
                }`}
              >
                <div className="flex items-end -space-x-3">
                  <span className="h-12 w-12 rounded-full bg-[#44B66B]" />
                  <span className="h-16 w-16 rounded-full bg-[#52C979]" />
                  <span className="h-12 w-12 rounded-full bg-[#3BA15E]" />
                </div>
                <HelpCircle className="absolute h-12 w-12 text-[#FFF39C] drop-shadow-md" />
              </div>
            )}
          </div>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold text-[#6E5444] sm:justify-start">
              <span>Racha: {streak}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#4B3224]">Récord: {bestStreak}</span>
            </div>

            <h2 className="mt-1 font-display text-2xl font-bold text-[#4B3224] sm:text-3xl">
              {phase === 'IDLE' && '¿Quién suena detrás del arbusto?'}
              {phase === 'LISTENING' && 'Escucha con atención...'}
              {phase === 'GUESSING' && '¿Qué instrumento está tocando?'}
              {phase === 'REVEALED' &&
                round &&
                `¡Era ${round.animal.name} con ${round.target.name}!`}
            </h2>

            <p className="mt-1.5 text-sm font-semibold text-[#6E5444]">
              {phase === 'REVEALED'
                ? '¡Muy bien! Ganaste 5 estrellas doradas.'
                : wrongIds.length > 0
                ? 'Ese no era, prueba escuchar otra vez y elige otro.'
                : 'Pulsa escuchar y adivina cuál de los 4 instrumentos suena.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
          {round && phase !== 'REVEALED' && (
            <button
              type="button"
              onClick={() => playInstrumentPhrase(round.target)}
              className="btn-toy-cream flex min-h-12 items-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4 text-[#3194DE]" />
              <span>Volver a escuchar</span>
            </button>
          )}
          <button
            type="button"
            onClick={startNextRound}
            className="btn-toy-meadow flex min-h-12 items-center gap-2 rounded-2xl px-6 py-2.5 font-display text-base font-bold whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{phase === 'IDLE' ? 'Empezar' : 'Otro sonido'}</span>
          </button>
        </div>
      </div>

      {round && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {round.options.map((inst) => {
            const isWrong = wrongIds.includes(inst.id);
            const isCorrect = phase === 'REVEALED' && inst.id === round.target.id;
            return (
              <button
                key={inst.id}
                type="button"
                disabled={phase === 'IDLE' || phase === 'REVEALED' || isWrong}
                onClick={() => handleGuess(inst)}
                className={`storybook-card flex min-h-28 items-center gap-4 rounded-[2rem] p-5 text-left transition-all ${
                  isCorrect
                    ? 'border-[4px] border-[#45C47B] bg-[#E8FAF0] scale-[1.02]'
                    : isWrong
                    ? 'opacity-45 grayscale'
                    : 'hover:-translate-y-1 active:scale-98'
                }`}
              >
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-white shadow-sm"
                  style={{ backgroundColor: `${inst.accentColor}20` }}
                >
                  <InstrumentEmblem id={inst.id} color={inst.accentColor} className="h-10 w-10" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl font-bold text-[#4B3224]">{inst.name}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#6E5444]">{inst.shortDesc}</p>
                </div>

                {isCorrect && <StarGlyph className="h-9 w-9 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
