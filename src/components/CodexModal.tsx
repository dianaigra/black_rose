import React, { useEffect, useState } from 'react';
import { Lock, X, ZoomIn } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { STAT_META } from '../data/stats';
import { CharacterId, ChoiceTone, ToneStats } from '../types/novel';
import { ResilientImage } from './ResilientImage';
import { StatIcon } from './StatIcon';

interface CodexModalProps {
  isOpen: boolean;
  unlockedCharacterIds: CharacterId[];
  revealedAnna: boolean;
  toneStats: ToneStats;
  onClose: () => void;
}

const CHARACTER_ORDER: CharacterId[] = [
  'ksyusha',
  'vadim',
  'mama',
  'papa',
  'sharik',
  'anna',
  'vasily',
];

export const CodexModal: React.FC<CodexModalProps> = ({
  isOpen,
  unlockedCharacterIds,
  revealedAnna,
  toneStats,
  onClose,
}) => {
  const [zoomedCharacterId, setZoomedCharacterId] =
    useState<CharacterId | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setZoomedCharacterId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!zoomedCharacterId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation();
        setZoomedCharacterId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [zoomedCharacterId]);

  if (!isOpen) return null;

  const zoomedChar = zoomedCharacterId ? CHARACTERS[zoomedCharacterId] : null;
  const zoomedDisplayName =
    zoomedChar && zoomedCharacterId === 'anna' && revealedAnna
      ? zoomedChar.revealedName || zoomedChar.name
      : zoomedChar?.name;
  const zoomedDisplayRole =
    zoomedChar && zoomedCharacterId === 'anna' && revealedAnna
      ? zoomedChar.revealedTitle || zoomedChar.role
      : zoomedChar?.title || zoomedChar?.role;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="codex-title"
    >
      <div className="relative w-full max-w-4xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-2xl bg-[#100d15] border border-white/15 text-[#f3efea] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="codex-title"
              className="text-2xl font-semibold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Персонажи Главы 1
            </h2>
            <p className="text-xs text-[#a89cad] mt-0.5">
              Открыто {unlockedCharacterIds.length} из {CHARACTER_ORDER.length} · Нажмите на портрет, чтобы рассмотреть крупнее
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно персонажей"
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dfd6e0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Live Stats Strip */}
        <div className="px-4 py-2.5 sm:px-6 border-b border-white/10 bg-[#14101c] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs shrink-0">
          <span className="text-[#a89cad]">Характер Ксюши:</span>
          {(['caring', 'bold', 'calm'] as ChoiceTone[]).map((tone) => {
            const meta = STAT_META[tone];
            return (
              <span
                key={tone}
                className="inline-flex items-center gap-1.5 tabular-nums text-[#e6dfe8]"
              >
                <StatIcon tone={tone} className={`w-3.5 h-3.5 ${meta.mysticTextClass}`} />
                <span className="text-[#bdb0c2]">{meta.label}:</span>
                <strong className="text-white font-semibold">{toneStats[tone]}</strong>
              </span>
            );
          })}
        </div>

        {/* Scrollable Character Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto vn-scroll grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
          {CHARACTER_ORDER.map((id) => {
            const char = CHARACTERS[id];
            const isUnlocked = unlockedCharacterIds.includes(id);

            const displayName =
              id === 'anna' && revealedAnna
                ? char.revealedName || char.name
                : char.name;
            const displayRole =
              id === 'anna' && revealedAnna
                ? char.revealedTitle || char.role
                : char.title || char.role;

            return (
              <article
                key={id}
                className="flex gap-4 p-4 rounded-xl bg-[#17131f] border border-white/10"
              >
                {isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => setZoomedCharacterId(id)}
                    aria-label={`Рассмотреть портрет: ${displayName}`}
                    className="group w-24 sm:w-28 aspect-[3/4] rounded-lg overflow-hidden shrink-0 bg-[#0b0910] relative cursor-pointer border border-white/10 hover:border-[#df7283]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#df7283]"
                  >
                    <ResilientImage
                      src={char.portraitUrl}
                      alt={displayName}
                      fallbackTitle={displayName}
                      atmosphere="mystic"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-md bg-black/70 border border-white/20 flex items-center justify-center text-white/90 opacity-80 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                ) : (
                  <div className="w-24 sm:w-28 aspect-[3/4] rounded-lg overflow-hidden shrink-0 bg-[#0b0910] relative">
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#776c7d] p-2 text-center">
                      <Lock className="w-5 h-5 mb-1.5 opacity-70" aria-hidden="true" />
                      <span className="text-[11px]">Не встречен</span>
                    </div>
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3
                      className="text-lg font-semibold text-white leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {isUnlocked ? displayName : 'Неизвестный персонаж'}
                    </h3>
                    <p className="text-xs text-[#df7283] mt-0.5">
                      {isUnlocked
                        ? `${displayRole} · ${char.ageLabel}`
                        : 'Появится по ходу сюжета'}
                    </p>
                    <p className="text-xs text-[#d1c8d4] leading-relaxed mt-2.5">
                      {isUnlocked
                        ? char.description
                        : 'Продолжайте чтение первой главы, чтобы открыть историю этого персонажа.'}
                    </p>
                  </div>

                  {isUnlocked && (
                    <p className="text-[11px] text-[#9b8fa1] mt-2.5 pt-2 border-t border-white/5 leading-snug">
                      {char.appearance}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Enlarged Character Portrait Lightbox */}
      {zoomedChar && zoomedDisplayName && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md"
          onClick={() => setZoomedCharacterId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Портрет персонажа ${zoomedDisplayName}`}
        >
          <div
            className="relative flex flex-col items-center max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomedCharacterId(null)}
              aria-label="Закрыть увеличенный портрет"
              className="absolute top-2 right-2 sm:-top-4 sm:-right-4 z-10 w-10 h-10 rounded-full bg-[#17131f]/90 hover:bg-[#271f33] border border-white/20 flex items-center justify-center text-white shadow-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="h-[min(66dvh,540px)] max-w-full aspect-[3/4] rounded-2xl overflow-hidden border border-[#df7283]/45 bg-[#0b0910] shadow-[0_28px_80px_rgba(0,0,0,0.9)]">
              <ResilientImage
                src={zoomedChar.portraitUrl}
                alt={zoomedDisplayName}
                fallbackTitle={zoomedDisplayName}
                atmosphere="mystic"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="mt-3 text-center px-3">
              <h3
                className="text-2xl font-semibold text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {zoomedDisplayName}
              </h3>
              <p className="text-xs sm:text-sm text-[#df7283] mt-0.5">
                {zoomedDisplayRole} · {zoomedChar.ageLabel}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

