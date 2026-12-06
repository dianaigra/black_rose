import React from 'react';
import {
  Bookmark,
  BookOpen,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { SCENE_BACKGROUNDS } from '../data/characters';
import { ResilientImage } from './ResilientImage';

interface TitleScreenProps {
  hasSavedProgress: boolean;
  manualSavesCount: number;
  savedLocationLabel?: string;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenSaves: () => void;
  onOpenCodex: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedProgress,
  manualSavesCount,
  savedLocationLabel,
  onStartNew,
  onContinue,
  onOpenSaves,
  onOpenCodex,
  onOpenSettings,
}) => {
  return (
    <div className="relative min-h-screen supports-[height:100dvh]:min-h-dvh w-full overflow-x-hidden overflow-y-auto bg-[#07060b] text-[#f3efea] flex flex-col justify-between">
      {/* Full-bleed atmospheric cover photography */}
      <div className="fixed inset-0 pointer-events-none">
        <ResilientImage
          src={SCENE_BACKGROUNDS.well_night.url}
          alt="Ночной колодец у края деревни"
          fallbackTitle="Чёрная роза: Колодец теней"
          atmosphere="mystic"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07050c]/95 via-[#090611]/75 to-[#07050c]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07050c] via-transparent to-[#07050c]/60" />
      </div>

      {/* Minimal Header */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-4 sm:gap-8">
        <span
          className="text-lg sm:text-xl font-semibold tracking-wide text-[#f3efea] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Чёрная роза
        </span>
      </header>

      {/* Hero Content */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-10 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#c7bcc8] font-medium mb-2">
            Глава 1
          </p>
          <h1
            className="text-3xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white mb-4 sm:mb-5"
            style={{
              fontFamily: 'var(--font-display)',
              textWrap: 'balance',
            }}
          >
            Колодец теней
          </h1>

          <p className="text-sm sm:text-lg text-[#dad1dc] leading-relaxed mb-6 sm:mb-8 max-w-xl">
            Шестнадцатилетняя Ксюша приезжает с семьёй и псом Шариком в старую деревню
            пропавших без вести бабушки и дедушки. Ночью заброшенный колодец за
            околицей начинает звать — и один шаг во тьму открывает мир багровых
            трав, чёрных замков и забытой тайны её крови.
          </p>

          {/* Actions */}
          <div className="flex flex-col items-stretch sm:items-start gap-2.5 sm:gap-3">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={hasSavedProgress ? onContinue : onStartNew}
                className="min-h-[46px] px-7 py-3 rounded-xl bg-[#9e1c2b] hover:bg-[#b52233] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_12px_30px_rgba(158,28,43,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e85d6f]"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                {hasSavedProgress ? 'Продолжить' : 'Начать'}
              </button>

              {hasSavedProgress && (
                <button
                  type="button"
                  onClick={onStartNew}
                  className="min-h-[44px] px-5 py-3 rounded-xl bg-[#181222]/90 hover:bg-[#241b32] border border-white/20 text-[#f3efea] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  <RotateCcw className="w-4 h-4 text-[#e06a7c]" aria-hidden="true" />
                  Начать главу заново
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenSaves}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#181222]/90 hover:bg-[#241b32] border border-white/20 text-[#f3efea] text-sm font-medium transition-colors inline-flex items-center justify-center sm:justify-start gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <Bookmark className="w-4 h-4 text-[#e06a7c]" aria-hidden="true" />
              Сохранения
              {manualSavesCount > 0 && (
                <span className="text-xs text-[#c7b8ce] tabular-nums">
                  ({manualSavesCount})
                </span>
              )}
            </button>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onOpenCodex}
                className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#130f1a]/85 hover:bg-[#1e1729] border border-white/15 text-[#dfd6e0] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                Персонажи
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#130f1a]/85 hover:bg-[#1e1729] border border-white/15 text-[#dfd6e0] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                Звук
              </button>
            </div>
          </div>

          {hasSavedProgress && savedLocationLabel && (
            <p className="mt-3 text-xs text-[#b5a7b8]">
              Последний момент: {savedLocationLabel}
            </p>
          )}
        </div>
      </main>

      {/* Quiet Bottom Strip */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs text-[#a397a6]">
        <div className="flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Повествование от лица Ксюши</span>
        </div>
        <span>Автосохранение прогресса активно</span>
      </footer>
    </div>
  );
};
