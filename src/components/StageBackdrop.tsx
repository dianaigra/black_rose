import React from 'react';
import { Check, Search, X } from 'lucide-react';
import { SCENE_BACKGROUNDS } from '../data/characters';
import { ITEMS } from '../data/items';
import { AtmosphereMode, ItemId, SceneHotspot, SceneId } from '../types/novel';
import { ResilientImage } from './ResilientImage';

interface StageBackdropProps {
  scene: SceneId;
  atmosphere: AtmosphereMode;
  effect?: 'none' | 'tremor' | 'flash' | 'mist-surge';
  searchHotspots?: SceneHotspot[];
  inventory: ItemId[];
  inspectedSpotIds: string[];
  hasChoices?: boolean;
  onInspectHotspot: (hotspot: SceneHotspot) => void;
  recentFoundMessage: string | null;
}

export const StageBackdrop: React.FC<StageBackdropProps> = ({
  scene,
  atmosphere,
  effect = 'none',
  searchHotspots,
  inventory,
  inspectedSpotIds,
  hasChoices = false,
  onInspectHotspot,
  recentFoundMessage,
}) => {
  const sceneMeta = SCENE_BACKGROUNDS[scene];

  const hasPendingItem = Boolean(
    searchHotspots?.some(
      (spot) => spot.givesItemId && !inventory.includes(spot.givesItemId)
    )
  );

  const renderSpotButton = (spot: SceneHotspot, isSpatial: boolean) => {
    const isItemHere = Boolean(spot.givesItemId);
    const foundThisItem = Boolean(
      spot.givesItemId && inventory.includes(spot.givesItemId)
    );
    const checkedEmpty = !isItemHere && inspectedSpotIds.includes(spot.id);
    const alreadyChecked = foundThisItem || checkedEmpty;
    const itemLabel = spot.givesItemId ? ITEMS[spot.givesItemId].name : '';

    return (
      <button
        key={spot.id}
        type="button"
        onClick={() => onInspectHotspot(spot)}
        disabled={alreadyChecked}
        data-cursor={alreadyChecked ? undefined : 'search'}
        style={
          isSpatial
            ? {
                left: `${spot.xPercent}%`,
                top: `${spot.yPercent}%`,
              }
            : undefined
        }
        className={`group pointer-events-auto flex items-center gap-2.5 text-left px-3 py-2 rounded-xl border backdrop-blur-md transition-all duration-200 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 ${
          isSpatial
            ? 'absolute -translate-x-1/2 -translate-y-1/2 max-w-[230px]'
            : 'w-full'
        } ${
          foundThisItem
            ? atmosphere === 'calm'
              ? 'bg-[#e6d6b8]/88 text-[#24190c] border-[#96733b] shadow-[0_8px_22px_rgba(0,0,0,0.45)]'
              : 'bg-[#381320]/90 text-[#ffe6ec] border-[#d4364e] shadow-[0_8px_22px_rgba(0,0,0,0.65)]'
            : checkedEmpty
              ? 'bg-black/45 text-white/60 border-white/15'
              : atmosphere === 'calm'
                ? 'bg-[#faf6ee]/86 hover:bg-white text-[#241a0f] border-[#b3986e]/80 hover:border-[#85693d] hover:scale-[1.03] shadow-[0_10px_26px_rgba(0,0,0,0.45)] focus-visible:ring-[#8c6b3b]'
                : 'bg-[#140c18]/86 hover:bg-[#241326] text-[#f7eef2] border-[#962235]/80 hover:border-[#e04860] hover:scale-[1.03] shadow-[0_10px_28px_rgba(0,0,0,0.7)] focus-visible:ring-[#e85d6f]'
        }`}
      >
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
            foundThisItem
              ? atmosphere === 'calm'
                ? 'bg-[#8f6d34] text-white'
                : 'bg-[#b8253c] text-white'
              : checkedEmpty
                ? 'bg-white/10 text-white/55'
                : atmosphere === 'calm'
                  ? 'bg-[#e8dcc5] text-[#5c431f] group-hover:bg-[#dfd0b2]'
                  : 'bg-[#2e1624] text-[#f07d90] group-hover:bg-[#471c32]'
          }`}
        >
          {foundThisItem ? (
            <Check className="w-4 h-4" aria-hidden="true" />
          ) : checkedEmpty ? (
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </span>

        <span className="min-w-0 flex flex-col">
          <span className="text-xs sm:text-[13px] font-semibold leading-tight">
            {spot.label}
          </span>
          {foundThisItem && (
            <span
              className={`text-[10px] font-medium mt-0.5 ${
                atmosphere === 'calm' ? 'text-[#664b20]' : 'text-[#f7a8b6]'
              }`}
            >
              Найдено: {itemLabel}
            </span>
          )}
          {checkedEmpty && (
            <span className="text-[10px] text-white/55 mt-0.5">
              Осмотрено · Пусто
            </span>
          )}
        </span>
      </button>
    );
  };

  return (
    <div className="absolute inset-0 overflow-hidden select-none">
      {/* Full-bleed hyper-realistic background photo */}
      <div
        key={scene}
        className="absolute inset-0 transition-opacity duration-1000 ease-out"
      >
        <ResilientImage
          src={sceneMeta.url}
          alt={sceneMeta.label}
          fallbackTitle={sceneMeta.label}
          atmosphere={atmosphere}
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Measured atmospheric scrim & vignette */}
      <div
        className={`absolute inset-0 transition-all duration-700 pointer-events-none ${
          atmosphere === 'calm'
            ? 'bg-gradient-to-b from-black/40 via-black/10 to-[#1a140c]/75'
            : 'bg-gradient-to-b from-[#07050c]/75 via-[#0b0612]/25 to-[#060409]/90'
        }`}
      />

      {/* Mystical subtle radial aura */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${
          atmosphere === 'mystic' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(145, 24, 46, 0.14) 0%, rgba(10, 7, 16, 0.55) 70%, rgba(4, 3, 7, 0.85) 100%)',
        }}
      />

      {/* Effect flash / mist surge overlay */}
      {effect === 'flash' && (
        <div className="absolute inset-0 bg-white/15 pointer-events-none animate-[fadeOut_0.9s_ease-out_forwards]" />
      )}
      {effect === 'mist-surge' && (
        <div
          className="absolute inset-0 pointer-events-none animate-mystic-shimmer"
          style={{
            background:
              'radial-gradient(ellipse at 50% 60%, rgba(180, 195, 225, 0.14) 0%, transparent 68%)',
          }}
        />
      )}

      {/* Subtle guidance caption while searching */}
      {searchHotspots &&
        searchHotspots.length > 0 &&
        hasPendingItem &&
        !recentFoundMessage && (
          <div className="absolute top-14 sm:top-16 inset-x-0 z-15 flex justify-center px-3 pointer-events-none">
            <span className="text-[11px] sm:text-sm font-medium text-white/95 bg-black/55 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/15 shadow-lg text-center">
              Выберите место, чтобы поискать предмет
            </span>
          </div>
        )}

      {/* Multi-option interactive search locations */}
      {searchHotspots && searchHotspots.length > 0 && (
        <div
          className={`absolute inset-x-0 top-14 sm:top-16 z-15 pointer-events-none ${
            hasChoices
              ? 'bottom-64 sm:bottom-72'
              : 'bottom-40 sm:bottom-48 lg:bottom-56'
          }`}
        >
          {/* Tall Desktop / Tablet: spatial options placed over real objects in the scene */}
          <div className="hidden lg:block [@media(min-width:640px)_and_(min-height:560px)]:block relative w-full h-full">
            {searchHotspots.map((spot) => renderSpotButton(spot, true))}
          </div>

          {/* Mobile Portrait & Short Landscape: clean 2-column grid of search options with zero overlap */}
          <div className="lg:hidden [@media(min-width:640px)_and_(min-height:560px)]:hidden h-full flex flex-col justify-end px-2.5 sm:px-4 pb-2 sm:pb-3">
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 max-w-2xl mx-auto w-full">
              {searchHotspots.map((spot) => renderSpotButton(spot, false))}
            </div>
          </div>
        </div>
      )}

      {/* Inspection feedback toast (item found or empty spot message) */}
      {recentFoundMessage && (
        <div className="absolute top-14 sm:top-18 inset-x-0 z-30 flex justify-center px-3 pointer-events-none">
          <div
            className={`max-w-lg text-center px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md ${
              atmosphere === 'calm'
                ? 'bg-[#faf6ee]/95 text-[#2d2215] border-[#a88d62]'
                : 'bg-[#150d18]/95 text-[#fde8ec] border-[#b82c42]'
            }`}
          >
            {recentFoundMessage}
          </div>
        </div>
      )}
    </div>
  );
};

