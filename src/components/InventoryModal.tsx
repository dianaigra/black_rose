import React from 'react';
import { Backpack, KeyRound, Search, X } from 'lucide-react';
import { ITEMS } from '../data/items';
import { ItemId } from '../types/novel';

interface InventoryModalProps {
  isOpen: boolean;
  inventory: ItemId[];
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  inventory,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inventory-title"
    >
      <div className="relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[84vh] flex flex-col rounded-2xl bg-[#100d15] border border-white/15 text-[#f3efea] shadow-2xl overflow-hidden">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <Backpack className="w-5 h-5 text-[#df7283]" aria-hidden="true" />
            <div>
              <h2
                id="inventory-title"
                className="text-2xl font-semibold text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Сумка Ксюши
              </h2>
              <p className="text-xs text-[#a89cad] mt-0.5">
                Найденных предметов: {inventory.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть инвентарь"
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dfd6e0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto vn-scroll space-y-3">
          {inventory.length === 0 ? (
            <div className="text-center py-10 text-[#9b8fa1]">
              <Search className="w-7 h-7 mx-auto mb-2.5 opacity-60" aria-hidden="true" />
              <p className="text-sm font-medium text-[#cfc5d4]">
                В сумке пока ничего нет
              </p>
              <p className="text-xs mt-1 max-w-sm mx-auto leading-relaxed">
                Осматривайте сцены, когда появляется поиск предметов — найденные
                вещи откроют особые действия в диалогах и помогут пройти дальше.
              </p>
            </div>
          ) : (
            inventory.map((id) => {
              const item = ITEMS[id];
              return (
                <article
                  key={id}
                  className="p-4 rounded-xl bg-[#17131f] border border-white/10 flex items-start gap-3.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#241622] border border-[#9e2236]/45 flex items-center justify-center shrink-0 text-[#eb7587]">
                    <KeyRound className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3
                        className="text-lg font-semibold text-white leading-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {item.name}
                      </h3>
                      <span className="text-[11px] text-[#df7283]">
                        {item.shortHint}
                      </span>
                    </div>
                    <p className="text-xs text-[#d1c8d4] leading-relaxed mt-1.5">
                      {item.description}
                    </p>
                    <p className="text-[11px] text-[#8d8194] mt-2">
                      Найдено: {item.foundAt}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
