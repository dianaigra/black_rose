import React, { useEffect } from 'react';

interface PortalTransitionOverlayProps {
  isActive: boolean;
  onMidpointSwitch: () => void;
  onComplete: () => void;
}

export const PortalTransitionOverlay: React.FC<PortalTransitionOverlayProps> = ({
  isActive,
  onMidpointSwitch,
  onComplete,
}) => {
  useEffect(() => {
    if (!isActive) return;

    const midTimer = window.setTimeout(() => {
      onMidpointSwitch();
    }, 950);

    const endTimer = window.setTimeout(() => {
      onComplete();
    }, 1950);

    return () => {
      window.clearTimeout(midTimer);
      window.clearTimeout(endTimer);
    };
  }, [isActive, onMidpointSwitch, onComplete]);

  if (!isActive) return null;

  return (
    <div
      onClick={() => {
        onMidpointSwitch();
        onComplete();
      }}
      role="status"
      aria-live="polite"
      aria-label="Переход через завесу колодца в мир вампиров"
      className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer select-none overflow-hidden animate-portal-curtain"
    >
      {/* Deep void backdrop */}
      <div className="absolute inset-0 bg-[#040208]" />

      {/* Crimson & violet dimensional rift glow */}
      <div
        className="absolute inset-0 animate-portal-rift"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(212, 54, 78, 0.45) 0%, rgba(105, 22, 68, 0.32) 32%, rgba(8, 5, 16, 0.96) 72%)',
        }}
      />

      {/* Concentric portal rings */}
      <div className="relative flex items-center justify-center">
        <div className="w-56 h-56 sm:w-80 sm:h-80 rounded-full border border-[#e05872]/50 shadow-[0_0_80px_rgba(212,54,78,0.45)] animate-portal-ring-outer" />
        <div className="absolute w-36 h-36 sm:w-52 sm:h-52 rounded-full border border-[#d6c2de]/45 shadow-[0_0_50px_rgba(214,194,222,0.3)] animate-portal-ring-inner" />
        <div className="absolute text-center px-6">
          <p
            className="text-xl sm:text-2xl font-semibold tracking-wider text-[#f7ebf0]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Завеса миров
          </p>
          <p className="text-xs text-[#d69aa6] mt-1 tracking-wide">
            Переход за грань колодца…
          </p>
        </div>
      </div>
    </div>
  );
};
