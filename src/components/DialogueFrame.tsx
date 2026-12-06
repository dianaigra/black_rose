import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  KeyRound,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { ITEMS } from '../data/items';
import { STAT_META } from '../data/stats';
import { ItemId, StoryChoice, StoryNode, TextSpeed } from '../types/novel';
import { StatIcon } from './StatIcon';

interface DialogueFrameProps {
  node: StoryNode;
  revealedAnna: boolean;
  textSpeed: TextSpeed;
  showStatHints: boolean;
  inventory: ItemId[];
  flags: string[];
  canGoBack: boolean;
  onGoBack: () => void;
  onAdvance: () => void;
  onSelectChoice: (choice: StoryChoice) => void;
}

export const DialogueFrame: React.FC<DialogueFrameProps> = ({
  node,
  revealedAnna,
  textSpeed,
  showStatHints,
  inventory,
  flags,
  canGoBack,
  onGoBack,
  onAdvance,
  onSelectChoice,
}) => {
  const [displayedCount, setDisplayedCount] = useState(
    textSpeed === 'instant' ? node.text.length : 0
  );

  const isTyping = displayedCount < node.text.length;
  const isCalm = node.atmosphere === 'calm';

  useEffect(() => {
    if (textSpeed === 'instant') {
      setDisplayedCount(node.text.length);
      return;
    }

    setDisplayedCount(0);
    const total = node.text.length;
    const stepChars = textSpeed === 'fast' ? 4 : 2;
    const intervalMs = textSpeed === 'fast' ? 14 : 20;

    const interval = window.setInterval(() => {
      setDisplayedCount((prev) => {
        if (prev >= total) {
          window.clearInterval(interval);
          return total;
        }
        return Math.min(total, prev + stepChars);
      });
    }, intervalMs);

    return () => window.clearInterval(interval);
  }, [node.id, node.text, textSpeed]);

  const handleBoxClick = () => {
    if (isTyping) {
      setDisplayedCount(node.text.length);
      return;
    }
    if (!node.choices || node.choices.length === 0) {
      onAdvance();
    }
  };

  // Resolve speaker display name and whether Ksyusha is thinking/narrating internally
  let speakerName = 'Ксюша';
  const isThoughts = !node.speakerId;
  const isUnrevealedQueen = node.speakerId === 'anna' && !revealedAnna;

  if (node.speakerId) {
    const profile = CHARACTERS[node.speakerId];
    if (node.speakerAlias) {
      speakerName = node.speakerAlias;
    } else if (profile.id === 'anna') {
      speakerName = revealedAnna ? 'Бабушка Анна' : profile.name;
    } else {
      speakerName = profile.name;
    }
  }

  // Filter choices by inventory items and story flags
  const visibleChoices = (node.choices || []).filter((choice) => {
    if (choice.requiresItemId && !inventory.includes(choice.requiresItemId)) {
      return false;
    }
    if (choice.excludesItemId && inventory.includes(choice.excludesItemId)) {
      return false;
    }
    if (choice.requiresFlag && !flags.includes(choice.requiresFlag)) {
      return false;
    }
    if (choice.excludesFlag && flags.includes(choice.excludesFlag)) {
      return false;
    }
    if (
      choice.requiresAllFlags &&
      !choice.requiresAllFlags.every((f) => flags.includes(f))
    ) {
      return false;
    }
    if (
      choice.requiresAnyFlag &&
      !choice.requiresAnyFlag.some((f) => flags.includes(f))
    ) {
      return false;
    }
    if (choice.missingItemNextNodeId && !choice.excludesItemId) {
      const unlockedSibling = (node.choices || []).some(
        (other) => other.requiresItemId && inventory.includes(other.requiresItemId)
      );
      if (unlockedSibling) return false;
    }
    return true;
  });

  const visibleText = node.text.slice(0, displayedCount);
  const hasVisibleChoices = visibleChoices.length > 0 && !isTyping;
  const isOddChoiceCount = visibleChoices.length % 2 === 1;

  return (
    <div className="relative z-20 w-full max-w-3xl mx-auto px-2.5 sm:px-6 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:pb-6">
      {/* Interactive Choices */}
      {hasVisibleChoices && (
        <div
          className="vn-choices-container mb-2 sm:mb-3.5 max-w-2xl mx-auto max-h-[34dvh] sm:max-h-[42dvh] overflow-y-auto vn-scroll pr-0.5"
          role="group"
          aria-label="Варианты выбора"
        >
          {visibleChoices.map((choice, idx) => {
            const requiredItem = choice.requiresItemId
              ? ITEMS[choice.requiresItemId]
              : null;
            const isLastOdd = isOddChoiceCount && idx === visibleChoices.length - 1;
            const statMeta = choice.tone ? STAT_META[choice.tone] : null;

            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => onSelectChoice(choice)}
                className={`group w-full text-left px-3.5 sm:px-5 py-2.5 sm:py-3.5 min-h-[44px] rounded-xl border backdrop-blur-md transition-all duration-200 flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                  isLastOdd ? 'vn-choice-span-full' : ''
                } ${
                  isCalm
                    ? 'bg-[#faf6ee]/82 hover:bg-[#faf6ee]/95 text-[#17120b] border-[#a88d62]/65 hover:border-[#85693d] shadow-[0_8px_22px_rgba(24,18,10,0.22)] focus-visible:ring-[#8c6b3b]'
                    : 'bg-[#120d17]/82 hover:bg-[#1e1223]/94 text-[#f7f3f7] border-[#962235]/65 hover:border-[#d43b53] shadow-[0_10px_26px_rgba(0,0,0,0.68)] focus-visible:ring-[#d43b53]'
                }`}
              >
                <div className="flex items-baseline gap-2 sm:gap-3 min-w-0">
                  <span
                    className={`text-[11px] sm:text-xs font-semibold tabular-nums shrink-0 ${
                      isCalm ? 'text-[#876b41]' : 'text-[#df6477]'
                    }`}
                  >
                    0{idx + 1}.
                  </span>
                  <div className="min-w-0">
                    {requiredItem && (
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold mr-1.5 ${
                          isCalm ? 'text-[#7b5822]' : 'text-[#f08b9b]'
                        }`}
                      >
                        <KeyRound className="w-3 h-3 inline" aria-hidden="true" />
                        [{requiredItem.name}]
                      </span>
                    )}
                    <span className="text-xs sm:text-[15px] font-medium leading-snug">
                      {choice.text}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {showStatHints && choice.tone && statMeta && (
                    <span
                      title={`+1 ${statMeta.label}`}
                      aria-label={`+1 ${statMeta.label}`}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
                        isCalm ? statMeta.calmTextClass : statMeta.mysticTextClass
                      }`}
                    >
                      <StatIcon tone={choice.tone} className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">{statMeta.label}</span>
                    </span>
                  )}
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
                      isCalm ? 'text-[#876b41]' : 'text-[#df6477]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Unified Dialogue Frame (Portrait-free, flanked by live sprites) */}
      <div
        onClick={handleBoxClick}
        role={visibleChoices.length === 0 ? 'button' : undefined}
        tabIndex={visibleChoices.length === 0 ? 0 : undefined}
        onKeyDown={(e) => {
          if (
            visibleChoices.length === 0 &&
            (e.key === 'Enter' || e.key === ' ')
          ) {
            e.preventDefault();
            handleBoxClick();
          }
        }}
        aria-label={
          visibleChoices.length === 0 ? 'Продолжить диалог' : 'Окно диалога'
        }
        className={`relative rounded-2xl transition-all duration-700 ease-out select-text ${
          visibleChoices.length === 0 ? 'cursor-pointer' : ''
        } ${
          isCalm
            ? 'bg-[#faf6ee]/80 text-[#14100a] border border-[#b3986e]/65 shadow-[0_22px_55px_rgba(20,14,8,0.28)] backdrop-blur-md'
            : 'bg-[#0b0811]/82 text-[#f8f4f8] border border-[#962034]/65 shadow-[0_26px_70px_rgba(0,0,0,0.82),0_0_45px_rgba(148,25,44,0.2)] backdrop-blur-lg'
        }`}
      >
        {/* Top shimmer / accent hairline */}
        <div
          className={`absolute inset-x-6 top-0 h-[1.5px] transition-all duration-700 ${
            isCalm
              ? 'bg-gradient-to-r from-transparent via-[#b08e59]/60 to-transparent'
              : 'bg-gradient-to-r from-transparent via-[#d4364e]/85 to-transparent'
          }`}
        />

        {/* Inner decorative frame border */}
        <div
          className={`pointer-events-none absolute inset-1.5 sm:inset-2 rounded-xl border transition-colors duration-700 ${
            isCalm ? 'border-[#b3986e]/25' : 'border-[#c2a4b0]/15'
          }`}
        />

        {/* Corner Ornaments: Calm botanical curves vs Mystical gothic filigree */}
        {isCalm ? (
          <>
            <svg
              className="vn-short-ornament pointer-events-none absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-5 h-5 sm:w-6 sm:h-6 text-[#9c7e4e]/55"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 12C2 6.5 6.5 2 12 2M5 14C5 9 9 5 14 5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <svg
              className="vn-short-ornament pointer-events-none absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-5 h-5 sm:w-6 sm:h-6 text-[#9c7e4e]/55 rotate-90"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 12C2 6.5 6.5 2 12 2M5 14C5 9 9 5 14 5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <svg
              className="vn-short-ornament pointer-events-none absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 w-5 h-5 sm:w-6 sm:h-6 text-[#9c7e4e]/55 -rotate-90"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 12C2 6.5 6.5 2 12 2M5 14C5 9 9 5 14 5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <svg
              className="vn-short-ornament pointer-events-none absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-5 h-5 sm:w-6 sm:h-6 text-[#9c7e4e]/55 rotate-180"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 12C2 6.5 6.5 2 12 2M5 14C5 9 9 5 14 5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </>
        ) : (
          <>
            <svg
              className="vn-short-ornament pointer-events-none absolute top-2 left-2 sm:top-2.5 sm:left-2.5 w-5 h-5 sm:w-7 sm:h-7 text-[#c9344b]/80"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 16V4C2 2.9 2.9 2 4 2H16M6 12L12 6M2 9L9 2"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
            </svg>
            <svg
              className="vn-short-ornament pointer-events-none absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-5 h-5 sm:w-7 sm:h-7 text-[#c9344b]/80 rotate-90"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 16V4C2 2.9 2.9 2 4 2H16M6 12L12 6M2 9L9 2"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
            </svg>
            <svg
              className="vn-short-ornament pointer-events-none absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 w-5 h-5 sm:w-7 sm:h-7 text-[#c9344b]/80 -rotate-90"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 16V4C2 2.9 2.9 2 4 2H16M6 12L12 6M2 9L9 2"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
            </svg>
            <svg
              className="vn-short-ornament pointer-events-none absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-5 h-5 sm:w-7 sm:h-7 text-[#c9344b]/80 rotate-180"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 16V4C2 2.9 2.9 2 4 2H16M6 12L12 6M2 9L9 2"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
            </svg>
          </>
        )}

        {/* Dialogue Content */}
        <div className="vn-short-dialogue-pad relative px-4 py-3 sm:px-7 sm:py-5 flex flex-col justify-between">
          {/* Speaker Header Row */}
          <div className="mb-1.5 sm:mb-2 flex items-baseline gap-2 flex-wrap">
            <h2
              className={`text-base sm:text-2xl font-bold uppercase tracking-[0.07em] leading-none ${
                isCalm
                  ? 'text-[#1c1308]'
                  : isUnrevealedQueen
                    ? 'text-[#f25c70] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]'
                    : 'text-[#ffffff] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {speakerName.toUpperCase()}
            </h2>
            {isThoughts && (
              <span
                className={`text-[11px] sm:text-sm font-medium italic tracking-[0.04em] ${
                  isCalm
                    ? 'text-[#6e5737]'
                    : 'text-[#c9b9cf] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]'
                }`}
              >
                мысли
              </span>
            )}
          </div>

          {/* Prose Text */}
          <p
            className={`vn-short-dialogue-text text-[14px] sm:text-base font-medium leading-relaxed ${
              hasVisibleChoices
                ? 'min-h-0 max-h-[20dvh] overflow-y-auto vn-scroll pr-1'
                : 'min-h-[3.25rem] sm:min-h-[4.5rem] max-h-[28dvh] overflow-y-auto vn-scroll pr-1'
            } ${
              isCalm
                ? 'text-[#17120b]'
                : isUnrevealedQueen
                  ? 'text-[#f56478] tracking-[0.01em] drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]'
                  : 'text-[#faf6fb] tracking-[0.01em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]'
            }`}
          >
            {visibleText}
            {isTyping && (
              <span
                className={`inline-block w-1.5 h-3.5 sm:h-4 ml-1 align-middle animate-pulse ${
                  isCalm ? 'bg-[#8f7143]' : 'bg-[#d4364e]'
                }`}
              />
            )}
          </p>

          {/* Footer Actions & Location */}
          <div className="mt-2 sm:mt-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {canGoBack && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onGoBack();
                  }}
                  className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 -ml-2 rounded-lg font-medium transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                    isCalm
                      ? 'text-[#665032] hover:bg-[#e8decb] focus-visible:ring-[#8c6b3b]'
                      : 'text-[#bfb2c4] hover:bg-white/10 focus-visible:ring-[#d43b53]'
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Назад
                </button>
              )}
              <span
                className={`truncate ${
                  isCalm ? 'text-[#766651]' : 'text-[#9e93a8]'
                }`}
              >
                {node.locationLabel}
              </span>
            </div>

            {visibleChoices.length === 0 && (
              <span
                className={`inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0 ${
                  isCalm ? 'text-[#735629]' : 'text-[#e27a8b]'
                }`}
              >
                {isTyping
                  ? 'Дочитать'
                  : node.isChapterEnd
                    ? 'Завершить главу'
                    : node.searchHotspots?.length
                      ? 'Продолжить'
                      : 'Далее'}
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
