import React from 'react';
import {
  Eye,
  EyeOff,
  Music,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TextSpeed, UserPreferences } from '../types/novel';

interface AudioSettingsModalProps {
  isOpen: boolean;
  preferences: UserPreferences;
  showStatHints?: boolean;
  onToggleStatHints?: (enabled: boolean) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onResetDefaults: () => void;
  onPreviewSfx: () => void;
  onClose: () => void;
}

const TEXT_SPEED_OPTIONS: { value: TextSpeed; label: string }[] = [
  { value: 'normal', label: 'Плавная' },
  { value: 'fast', label: 'Быстрая' },
  { value: 'instant', label: 'Мгновенная' },
];

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  isOpen,
  preferences,
  showStatHints = true,
  onToggleStatHints,
  onUpdatePreferences,
  onResetDefaults,
  onPreviewSfx,
  onClose,
}) => {
  if (!isOpen) return null;

  const channels: {
    key: 'musicVolume' | 'ambienceVolume' | 'sfxVolume';
    label: string;
    hint: string;
    value: number;
    icon: React.ReactNode;
    hasPreview?: boolean;
  }[] = [
    {
      key: 'musicVolume',
      label: 'Музыка',
      hint: 'Мелодии и аккорды сцен',
      value: preferences.musicVolume,
      icon: <Music className="w-4 h-4 text-[#eb7587]" aria-hidden="true" />,
    },
    {
      key: 'ambienceVolume',
      label: 'Окружение',
      hint: 'Природа, камин, ветер и эхо',
      value: preferences.ambienceVolume,
      icon: <Trees className="w-4 h-4 text-[#e0b878]" aria-hidden="true" />,
    },
    {
      key: 'sfxVolume',
      label: 'Эффекты',
      hint: 'Выборы, предметы и переходы',
      value: preferences.sfxVolume,
      icon: <Sparkles className="w-4 h-4 text-[#d5a6bd]" aria-hidden="true" />,
      hasPreview: true,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-2xl bg-[#100d15] border border-white/15 text-[#f3efea] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <SlidersHorizontal
              className="w-5 h-5 text-[#df7283]"
              aria-hidden="true"
            />
            <div>
              <h2
                id="audio-settings-title"
                className="text-2xl font-semibold text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Звук и чтение
              </h2>
              <p className="text-xs text-[#a89cad] mt-0.5">
                Микшер каналов и скорость появления текста
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть настройки"
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#dfd6e0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto vn-scroll space-y-5 sm:space-y-6">
          {/* Master Sound Toggle */}
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <p className="text-sm font-semibold text-white">Общий звук</p>
              <p className="text-xs text-[#a89cad] mt-0.5">
                {preferences.soundEnabled
                  ? 'Звуковое сопровождение включено'
                  : 'Весь звук отключён'}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })
              }
              aria-pressed={preferences.soundEnabled}
              className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                preferences.soundEnabled
                  ? 'bg-[#9e1c2b] hover:bg-[#b52233] text-white focus-visible:ring-[#e85d6f]'
                  : 'bg-white/10 hover:bg-white/15 text-[#cbbec9] border border-white/15 focus-visible:ring-white/40'
              }`}
            >
              {preferences.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Включён
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                  Выключен
                </>
              )}
            </button>
          </div>

          {/* 3-Channel Volume Sliders */}
          <div
            className={`space-y-4 transition-opacity ${
              preferences.soundEnabled ? 'opacity-100' : 'opacity-45'
            }`}
          >
            {channels.map((ch) => {
              const pct = Math.round(ch.value * 100);
              return (
                <div key={ch.key} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor={`slider-${ch.key}`}
                      className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                    >
                      {ch.icon}
                      <span className="text-sm font-medium text-white">
                        {ch.label}
                      </span>
                      <span className="hidden sm:inline text-xs text-[#9c8fa3]">
                        · {ch.hint}
                      </span>
                    </label>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {ch.hasPreview && (
                        <button
                          type="button"
                          disabled={!preferences.soundEnabled}
                          onClick={onPreviewSfx}
                          className="text-xs text-[#e27a8b] hover:text-[#f59aa9] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors underline underline-offset-4"
                        >
                          Проверить
                        </button>
                      )}
                      <span className="text-xs font-medium text-[#d9cedc] tabular-nums w-9 text-right">
                        {pct}%
                      </span>
                    </div>
                  </div>

                  <input
                    id={`slider-${ch.key}`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    disabled={!preferences.soundEnabled}
                    value={pct}
                    onChange={(e) =>
                      onUpdatePreferences({
                        [ch.key]: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full h-2 rounded-lg appearance-none bg-white/10 accent-[#c92a42] cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e85d6f]"
                  />
                </div>
              );
            })}
          </div>

          {/* Text Speed Selector */}
          <div className="pt-5 border-t border-white/10 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-white">
                Скорость текста
              </p>
              <span className="text-xs text-[#9c8fa3]">
                Появление реплик в рамке
              </span>
            </div>

            <div
              className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10"
              role="group"
              aria-label="Скорость появления текста"
            >
              {TEXT_SPEED_OPTIONS.map((opt) => {
                const active = preferences.textSpeed === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({ textSpeed: opt.value })
                    }
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e85d6f] ${
                      active
                        ? 'bg-[#9e1c2b] text-white shadow-sm'
                        : 'text-[#cfc5d4] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {onToggleStatHints && (
            <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">
                  Подсказки статов на выборах
                </p>
                <p className="text-xs text-[#a89cad] mt-0.5">
                  {showStatHints
                    ? 'Рядом с вариантами показан значок стата'
                    : 'Значки статов в диалогах скрыты'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleStatHints(!showStatHints)}
                aria-pressed={showStatHints}
                className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  showStatHints
                    ? 'bg-[#9e1c2b] hover:bg-[#b52233] text-white focus-visible:ring-[#e85d6f]'
                    : 'bg-white/10 hover:bg-white/15 text-[#cbbec9] border border-white/15 focus-visible:ring-white/40'
                }`}
              >
                {showStatHints ? (
                  <>
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    С подсказками
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                    Без подсказок
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-white/10 bg-[#0b090f] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onResetDefaults}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#b8abb9] hover:text-white hover:bg-white/5 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Сбросить
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
