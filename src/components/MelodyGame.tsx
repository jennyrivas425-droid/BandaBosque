import { HelpCircle, Moon, Music2, Play, RotateCcw, Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { BAND_MEMBERS, NOTES } from '../data/gameData';
import type { PlayerProgress } from '../types/game';
import { StarGlyph } from './CustomIcons';
import { DuoModeBoard } from './DuoModeBoard';
import { GuessSoundGame } from './GuessSoundGame';

interface MelodyGameProps {
  progress: PlayerProgress;
  onWinRound: (stars: number, newStreak: number) => void;
  onNotePlayed?: () => void;
  onOpenLullaby?: () => void;
}

type GameMode = 'melodia' | 'adivina' | 'duo';
type GamePhase = 'IDLE' | 'LISTENING' | 'PLAYER_TURN' | 'WIN_ROUND' | 'TRY_AGAIN';
type Difficulty = 'facil' | 'normal' | 'reto';

const PAD_INDICES = [0, 2, 3, 5];
const DIFFICULTY_LENGTH: Record<Difficulty, number> = {
  facil: 3,
  normal: 4,
  reto: 5,
};
const DIFFICULTY_STARS: Record<Difficulty, number> = {
  facil: 4,
  normal: 6,
  reto: 9,
};

export function MelodyGame({
  progress,
  onWinRound,
  onNotePlayed,
  onOpenLullaby,
}: MelodyGameProps) {
  const [gameMode, setGameMode] = useState<GameMode>('melodia');
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');
  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState(0);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setPhase('LISTENING');
      setPlayerStep(0);

      seq.forEach((noteIdx, i) => {
        const startT = window.setTimeout(() => {
          setLitPad(noteIdx);
          soundEngine.playNote('xilofono', NOTES[noteIdx].freq, noteIdx, 0.3);
        }, 480 + i * 680);

        const endT = window.setTimeout(() => {
          setLitPad(null);
        }, 480 + i * 680 + 440);

        timersRef.current.push(startT, endT);
      });

      const doneT = window.setTimeout(() => {
        setPhase('PLAYER_TURN');
      }, 480 + seq.length * 680 + 180);
      timersRef.current.push(doneT);
    },
    [clearTimers]
  );

  const startNewRound = useCallback(
    (diff: Difficulty = difficulty) => {
      soundEngine.playPop();
      const length = DIFFICULTY_LENGTH[diff];
      const nextSeq: number[] = [];
      for (let i = 0; i < length; i++) {
        const pick = PAD_INDICES[Math.floor(Math.random() * PAD_INDICES.length)];
        nextSeq.push(pick);
      }
      setSequence(nextSeq);
      playSequence(nextSeq);
    },
    [difficulty, playSequence]
  );

  const handlePadPress = (noteIdx: number) => {
    if (phase !== 'PLAYER_TURN') return;

    setLitPad(noteIdx);
    soundEngine.playNote('xilofono', NOTES[noteIdx].freq, noteIdx, 0.3);
    const clearT = window.setTimeout(() => setLitPad(null), 240);
    timersRef.current.push(clearT);

    const expected = sequence[playerStep];
    if (noteIdx === expected) {
      const nextStep = playerStep + 1;
      if (nextStep >= sequence.length) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setPhase('WIN_ROUND');
        soundEngine.playSuccessFanfare();
        onWinRound(DIFFICULTY_STARS[difficulty], nextStreak);
      } else {
        setPlayerStep(nextStep);
      }
    } else {
      soundEngine.playGentleOops();
      setStreak(0);
      setPhase('TRY_AGAIN');
    }
  };

  const statusText = {
    IDLE: 'Pulsa "Empezar reto" para escuchar la melodía del oso.',
    LISTENING: 'Escucha con atención los sonidos mágicos...',
    PLAYER_TURN: `¡Tu turno! Repite las notas en orden (${playerStep}/${sequence.length})`,
    WIN_ROUND: `¡Genial! Ganaste ${DIFFICULTY_STARS[difficulty]} estrellas doradas.`,
    TRY_AGAIN: '¡Casi! Escucha otra vez y lo lograrás.',
  }[phase];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Games Hub Header + Mode Switcher */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          className="inline-flex flex-wrap gap-1.5 rounded-3xl border-2 border-[#EBDAB9] bg-[#FFFDF7] p-1.5 shadow-xs"
          role="tablist"
          aria-label="Modos de juego"
        >
          {([
            ['melodia', 'Sigue la Melodía', Music2],
            ['adivina', '¿Quién suena?', HelpCircle],
            ['duo', 'Modo Dúo', Users],
          ] as [GameMode, string, typeof Music2][]).map(([id, label, Icon]) => {
            const active = gameMode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  soundEngine.playPop();
                  clearTimers();
                  setGameMode(id);
                }}
                className={`flex min-h-11 items-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#43A4EB] text-white shadow-xs'
                    : 'text-[#6E5444] hover:bg-[#FFF4DF] hover:text-[#4B3224]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {onOpenLullaby && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              onOpenLullaby();
            }}
            className="flex min-h-11 w-fit items-center gap-2 rounded-2xl border-2 border-white bg-gradient-to-b from-[#2A3B6E] to-[#1D2B52] px-4 py-2 font-display text-sm font-bold text-[#FFF3B0] shadow-[0_4px_0_#131D3A] whitespace-nowrap active:translate-y-0.5"
          >
            <Moon className="h-4 w-4 fill-current" />
            <span>Hora de Dormir</span>
          </button>
        )}
      </div>

      {gameMode === 'adivina' && (
        <GuessSoundGame
          bestStreak={progress.bestMelodyStreak}
          onWinRound={onWinRound}
        />
      )}

      {gameMode === 'duo' && <DuoModeBoard onNotePlayed={onNotePlayed} />}

      {gameMode === 'melodia' && (
        <>
          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#6E5444]">
                <span>Juego de Memoria Musical</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#4B3224]">Racha: {streak}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#4B3224]">Récord: {progress.bestMelodyStreak}</span>
              </div>
              <h1 className="mt-1 font-display text-3xl font-bold text-[#4B3224] sm:text-4xl">
                Sigue la Melodía
              </h1>
            </div>

            <div className="inline-flex rounded-2xl border-2 border-[#EBDAB9] bg-[#FFFDF7] p-1 shadow-xs">
              {([
                ['facil', 'Fácil (3)'],
                ['normal', 'Normal (4)'],
                ['reto', 'Experto (5)'],
              ] as [Difficulty, string][]).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setDifficulty(id);
                    if (phase !== 'IDLE') {
                      startNewRound(id);
                    }
                  }}
                  className={`rounded-xl px-3.5 py-2 font-display text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    difficulty === id
                      ? 'bg-[#43A4EB] text-white shadow-xs'
                      : 'text-[#6E5444] hover:text-[#4B3224]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="storybook-card mt-6 flex flex-col items-center justify-between gap-5 rounded-[2rem] p-6 sm:flex-row">
            <div className="flex items-center gap-4">
              <img
                src={BAND_MEMBERS[1].image}
                alt="Oso Bruno te guía en el juego de melodía"
                referrerPolicy="no-referrer"
                className={`h-24 w-24 rounded-3xl border-[3px] border-[#FFFFFF] bg-[#FFFBF2] object-cover object-top shadow-md ${
                  phase === 'LISTENING' || phase === 'WIN_ROUND' ? 'animate-band-dance' : 'animate-animal-idle'
                }`}
              />
              <div>
                <p className="font-display text-2xl font-bold text-[#4B3224]">
                  {statusText}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#6E5444]">
                  Tienes <strong className="tabular-nums text-[#4B3224]">{progress.stars} estrellas</strong> para desbloquear instrumentos.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {phase === 'TRY_AGAIN' && (
                <button
                  type="button"
                  onClick={() => playSequence(sequence)}
                  className="btn-toy-cream flex min-h-12 items-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Repetir</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => startNewRound()}
                disabled={phase === 'LISTENING'}
                className="btn-toy-sky flex min-h-12 items-center gap-2 rounded-2xl px-6 py-2.5 font-display text-base font-bold whitespace-nowrap disabled:opacity-60"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{phase === 'WIN_ROUND' ? 'Siguiente melodía' : 'Empezar reto'}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-5 sm:gap-6">
            {PAD_INDICES.map((noteIdx) => {
              const note = NOTES[noteIdx];
              const isLit = litPad === noteIdx;
              return (
                <button
                  key={note.id}
                  type="button"
                  onPointerDown={() => handlePadPress(noteIdx)}
                  disabled={phase !== 'PLAYER_TURN'}
                  className={`flex min-h-40 flex-col items-center justify-center gap-2 rounded-[2.5rem] border-[5px] border-white text-white transition-all select-none sm:min-h-52 ${
                    isLit
                      ? 'animate-drum-thump scale-105 brightness-110 ring-8 ring-[#FFDE59]/70'
                      : phase === 'PLAYER_TURN'
                      ? 'hover:scale-[1.03] active:scale-95'
                      : 'opacity-85'
                  }`}
                  style={{
                    background: `linear-gradient(180deg, ${note.color} 0%, ${note.darkColor} 100%)`,
                    boxShadow: isLit ? `0 3px 0 ${note.darkColor}` : `0 11px 0 ${note.darkColor}`,
                  }}
                >
                  {phase === 'WIN_ROUND' ? (
                    <StarGlyph className="h-12 w-12" />
                  ) : (
                    <span className="font-display text-4xl font-bold sm:text-5xl">
                      {note.label}
                    </span>
                  )}
                  <span className="font-display text-base font-semibold opacity-95">
                    {note.animalLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
