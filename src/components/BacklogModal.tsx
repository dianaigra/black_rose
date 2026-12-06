import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { BacklogEntry } from '../types/novel';

interface BacklogModalProps {
  isOpen: boolean;
  entries: BacklogEntry[];
  onClose: () => void;
}

export const BacklogModal: React.FC<BacklogModalProps> = ({
  isOpen,
  entries,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backlog-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92dvh] sm:max-h-[85vh] flex flex-col rounded-2xl bg-[#100d15] border border-white/15 text-[#f3efea] shadow-2xl overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="backlog-title"
              className="text-2xl font-semibold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Журнал диалогов
            </h2>
            <p className="text-xs text-[#a89cad] mt-0.5">
              Пройдено реплик: {entries.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть журнал"
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dfd6e0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={scrollRef}
          className="p-4 sm:p-6 overflow-y-auto vn-scroll space-y-3.5 sm:space-y-4"
        >
          {entries.length === 0 ? (
            <p className="text-sm text-[#9b8fa1] text-center py-10">
              История диалогов пока пуста.
            </p>
          ) : (
            entries.map((entry, idx) => (
              <div
                key={`${entry.nodeId}-${idx}`}
                className="pb-4 border-b border-white/10 last:border-b-0 last:pb-0"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <span
                    className={`text-base font-semibold ${
                      entry.atmosphere === 'calm'
                        ? 'text-[#e8cfa1]'
                        : 'text-[#eb7587]'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {entry.speakerLabel}
                  </span>
                  <span className="text-[11px] text-[#8d8194]">
                    {entry.atmosphere === 'calm' ? 'Спокойная' : 'Мистическая'}
                  </span>
                </div>
                <p className="text-sm text-[#e6dfe8] leading-relaxed">
                  {entry.text}
                </p>
                {entry.chosenText && (
                  <p className="text-xs text-[#c7b4c9] mt-2 italic">
                    Ваш выбор: «{entry.chosenText}»
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
