import React from 'react';
import { ChevronRight, Eye, EyeOff } from 'lucide-react';
import { STAT_META } from '../data/stats';
import { ChoiceTone } from '../types/novel';
import { StatIcon } from './StatIcon';

interface HintsChoiceOverlayProps {
  onSelectHintsMode: (enabled: boolean) => void;
}

const STAT_ORDER: ChoiceTone[] = ['caring', 'bold', 'calm'];

export const HintsChoiceOverlay: React.FC<HintsChoiceOverlayProps> = ({
  onSelectHintsMode,
}) => {
  return (
    <div
      className="relative z-30 flex-1 min-h-0 flex items-center justify-center p-3 sm:p-6 overflow-y-auto vn-scroll"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hints-mode-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#f7f1e5]/92 text-[#1b140c] border border-[#b3986e]/70 shadow-[0_24px_65px_rgba(20,14,8,0.42)] backdrop-blur-md p-4 sm:p-7 my-auto">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#7a5d32] mb-1.5">
          Глава I · Начало пути
        </p>

        <h1
          id="hints-mode-title"
          className="text-2xl sm:text-3xl font-semibold text-[#171109] leading-tight mb-2.5"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          Подсказки статов в диалогах
        </h1>

        <p className="text-xs sm:text-sm text-[#3d3020] leading-relaxed mb-4">
          При прохождении главы каждый диалоговый выбор прибавляет{' '}
          <strong className="font-semibold text-[#171109]">+1</strong> к одному из
          трёх статов характера Ксюши:
        </p>

        {/* Legend of the 3 stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">
          {STAT_ORDER.map((tone) => {
            const meta = STAT_META[tone];
            return (
              <div
                key={tone}
                className="rounded-xl bg-[#efe5d2]/85 border border-[#b3986e]/40 px-3 py-2 flex sm:flex-col items-center sm:items-start gap-2.5 sm:gap-1"
              >
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.calmTextClass}`}
                >
                  <StatIcon tone={tone} className="w-3.5 h-3.5 shrink-0" />
                  {meta.label}
                </span>
                <span className="text-[11px] text-[#5c4b34] leading-snug">
                  {meta.shortDesc}
                </span>
              </div>
            );
          })}
        </div>

        {/* Two choices: with hints or without hints */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onSelectHintsMode(true)}
            className="group w-full text-left px-4 py-3.5 min-h-[52px] rounded-xl bg-[#8f2436] hover:bg-[#a62a3f] text-white border border-[#6e1726] shadow-[0_10px_25px_rgba(143,36,54,0.28)] transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f2436]"
          >
            <div className="flex items-start gap-3 min-w-0">
              <Eye className="w-4 h-4 mt-0.5 shrink-0 text-[#ffd5dc]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm sm:text-[15px] font-semibold leading-snug">
                  С подсказками
                </p>
                <p className="text-[11px] sm:text-xs text-[#f7dce1] leading-snug mt-0.5">
                  Рядом с каждым выбором будет показан значок стата
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-4 h-4 shrink-0 text-[#ffd5dc] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onSelectHintsMode(false)}
            className="group w-full text-left px-4 py-3.5 min-h-[52px] rounded-xl bg-[#faf6ee]/90 hover:bg-white text-[#1c140b] border border-[#a88d62]/70 hover:border-[#85693d] transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8c6b3b]"
          >
            <div className="flex items-start gap-3 min-w-0">
              <EyeOff className="w-4 h-4 mt-0.5 shrink-0 text-[#73572e]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm sm:text-[15px] font-semibold leading-snug">
                  Без подсказок
                </p>
                <p className="text-[11px] sm:text-xs text-[#5c4b34] leading-snug mt-0.5">
                  Значки статов скрыты — выбирайте по интуиции
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-4 h-4 shrink-0 text-[#73572e] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
};
