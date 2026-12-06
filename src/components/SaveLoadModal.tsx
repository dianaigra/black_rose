import React, { useState } from 'react';
import {
  BookmarkPlus,
  Download,
  GitBranch,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { SCENE_BACKGROUNDS } from '../data/characters';
import { ManualSaveSlot } from '../types/novel';
import { SAVE_SLOT_COUNT } from '../utils/saveStore';

interface SaveLoadModalProps {
  isOpen: boolean;
  canSave: boolean;
  slots: Record<number, ManualSaveSlot>;
  currentLocationLabel?: string;
  currentHasChoices?: boolean;
  onSaveSlot: (slotId: number) => void;
  onLoadSlot: (slot: ManualSaveSlot) => void;
  onDeleteSlot: (slotId: number) => void;
  onClose: () => void;
}

function formatSavedDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  isOpen,
  canSave,
  slots,
  currentLocationLabel,
  currentHasChoices,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onClose,
}) => {
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);
  const [justSavedSlot, setJustSavedSlot] = useState<number | null>(null);

  if (!isOpen) return null;

  const slotIds = Array.from({ length: SAVE_SLOT_COUNT }, (_, idx) => idx + 1);
  const occupiedCount = slotIds.filter((id) => Boolean(slots[id])).length;

  const handleSave = (slotId: number) => {
    setConfirmDeleteSlot(null);
    onSaveSlot(slotId);
    setJustSavedSlot(slotId);
    window.setTimeout(() => {
      setJustSavedSlot((prev) => (prev === slotId ? null : prev));
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saves-modal-title"
    >
      <div className="relative w-full max-w-4xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-2xl bg-[#100d15] border border-white/15 text-[#f3efea] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2
                id="saves-modal-title"
                className="text-2xl font-semibold text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Сохранения
              </h2>
              <span className="text-xs text-[#a89cad] tabular-nums">
                Занято {occupiedCount} из {SAVE_SLOT_COUNT}
              </span>
            </div>
            <p className="text-xs text-[#a89cad] mt-0.5 truncate">
              {canSave && currentLocationLabel
                ? `Текущий момент: ${currentLocationLabel}${
                    currentHasChoices ? ' · Перед важным выбором' : ''
                  }`
                : 'Выберите сохранённое окно, чтобы продолжить историю с нужного момента'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmDeleteSlot(null);
              onClose();
            }}
            aria-label="Закрыть окно сохранений"
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dfd6e0] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Save Slot Windows Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto vn-scroll grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {slotIds.map((slotId) => {
            const slot = slots[slotId];
            const isConfirmingDelete = confirmDeleteSlot === slotId;
            const wasJustSaved = justSavedSlot === slotId;

            if (!slot) {
              return (
                <div
                  key={slotId}
                  className="rounded-xl border border-dashed border-white/15 bg-white/[0.025] p-4 flex flex-col justify-between min-h-[156px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#9d90a3]">
                      Ячейка {slotId}
                    </span>
                    <span className="text-[11px] text-[#7c7184]">Свободно</span>
                  </div>

                  <p className="text-xs text-[#9b8fa1] my-3 leading-relaxed">
                    {canSave
                      ? 'Пустое окно сохранения. Сохраните текущий момент перед выбором или сменой сцены.'
                      : 'Пустое окно сохранения. Сохраниться можно во время игры через кнопку «Сохранения» в верхней панели.'}
                  </p>

                  {canSave ? (
                    <button
                      type="button"
                      onClick={() => handleSave(slotId)}
                      className="w-full py-2.5 px-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      Сохранить в ячейку {slotId}
                    </button>
                  ) : (
                    <div className="text-[11px] text-[#786d80] italic">
                      Нет сохранённых данных
                    </div>
                  )}
                </div>
              );
            }

            const sceneMeta = SCENE_BACKGROUNDS[slot.scene];

            return (
              <div
                key={slotId}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  wasJustSaved
                    ? 'border-[#d43b53]/80 bg-[#2a121d]/65'
                    : 'border-white/15 bg-[#16111e]/90'
                }`}
              >
                <div className="flex gap-3 sm:gap-3.5 min-w-0">
                  {/* Scene Thumbnail */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-[#0b0811]">
                    {sceneMeta?.url && (
                      <img
                        src={sceneMeta.url}
                        alt={slot.locationLabel}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                  </div>

                  {/* Metadata & Dialogue Preview */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-[#b4a7ba]">
                      <span className="font-semibold uppercase tracking-wider text-white/90">
                        Ячейка {slotId}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatSavedDate(slot.savedAt)} · {slot.progressPct}%
                      </span>
                    </div>

                    <h3
                      className="text-base font-semibold text-white truncate mt-0.5"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {slot.locationLabel}
                    </h3>

                    {slot.hasChoices && (
                      <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#f07d90]">
                        <GitBranch className="w-3 h-3" aria-hidden="true" />
                        <span>Перед выбором</span>
                      </div>
                    )}

                    <p className="text-xs text-[#cfc6d4] mt-1 line-clamp-2 leading-snug">
                      <span className="text-[#a89cad]">{slot.speakerLabel}: </span>
                      {slot.textPreview}
                    </p>
                  </div>
                </div>

                {/* Slot Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteSlot(null);
                      onLoadSlot(slot);
                    }}
                    className="flex-1 min-w-[155px] py-2 px-3 rounded-lg bg-[#9e1c2b] hover:bg-[#b52233] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e85d6f]"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Загрузить сохранение
                  </button>

                  {canSave && (
                    <button
                      type="button"
                      onClick={() => handleSave(slotId)}
                      title="Перезаписать текущим моментом"
                      className="py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[#f3efea] text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      {wasJustSaved ? 'Сохранено!' : 'Перезаписать'}
                    </button>
                  )}

                  {isConfirmingDelete ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSlot(slotId);
                          setConfirmDeleteSlot(null);
                        }}
                        className="py-2 px-2.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Удалить
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlot(null)}
                        className="py-2 px-2 rounded-lg bg-white/10 hover:bg-white/15 text-[#dfd6e0] text-[11px] cursor-pointer"
                      >
                        Отмена
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteSlot(slotId)}
                      aria-label={`Удалить сохранение в ячейке ${slotId}`}
                      title="Удалить сохранение"
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[#bfb2c4] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
