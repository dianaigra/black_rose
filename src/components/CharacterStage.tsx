import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CHARACTERS } from '../data/characters';
import { resolveStageDirection } from '../data/stageDirections';
import { CharacterId, SpriteMood, StoryNode } from '../types/novel';

interface CharacterStageProps {
  node: StoryNode;
  revealedAnna: boolean;
  isHidden: boolean;
}

function getSpriteUrl(characterId: CharacterId, mood: SpriteMood): string {
  const profile = CHARACTERS[characterId];
  if (mood !== 'default' && profile.moodSpriteUrls?.[mood]) {
    return profile.moodSpriteUrls[mood]!;
  }
  return profile.spriteUrl;
}

interface CharacterSlotProps {
  characterId: CharacterId;
  mood: SpriteMood;
  side: 'left' | 'right' | 'center';
  isSolo: boolean;
  isSpeaking: boolean;
  isNarration: boolean;
  atmosphere: StoryNode['atmosphere'];
  revealedAnna: boolean;
}

const CharacterSlot: React.FC<CharacterSlotProps> = ({
  characterId,
  mood,
  side,
  isSolo,
  isSpeaking,
  isNarration,
  atmosphere,
  revealedAnna,
}) => {
  const profile = CHARACTERS[characterId];
  const spriteUrl = getSpriteUrl(characterId, mood);
  const isSharik = characterId === 'sharik';
  const isVasily = characterId === 'vasily';

  const displayName =
    characterId === 'anna' && revealedAnna
      ? profile.revealedName || profile.name
      : profile.name;

  // Keep all characters clearly visible with subtle focus emphasis on the active speaker
  const isHighlighted = isSpeaking || side === 'center';
  const targetOpacity = isHighlighted
    ? 1
    : isNarration
      ? side === 'left'
        ? 1
        : 0.94
      : 0.9;
  const targetBrightness = isHighlighted
    ? 1.06
    : isNarration
      ? side === 'left'
        ? 1.02
        : 0.95
      : 0.92;

  const positionClasses = isSharik
    ? `vn-sharik-slot right-1 sm:right-4 md:right-6 lg:right-10 xl:right-16`
    : side === 'center'
      ? `vn-center-slot left-1/2 -translate-x-1/2`
      : side === 'left'
        ? isSolo
          ? `vn-solo-slot left-1/2 -translate-x-1/2 sm:left-4 sm:translate-x-0 md:left-6 lg:left-8 xl:left-14`
          : `vn-side-slot left-0 sm:left-2 md:left-4 lg:left-8 xl:left-14`
        : `vn-side-slot right-0 sm:right-2 md:right-4 lg:right-8 xl:right-14`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: targetOpacity }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      style={{
        filter: `brightness(${targetBrightness})`,
      }}
      className={`absolute pointer-events-none select-none flex items-end justify-center transition-[filter] duration-300 ${positionClasses} ${
        isSpeaking ? 'z-[16]' : 'z-[14]'
      }`}
    >
      {/* Subtle atmospheric backlight behind character (or intense crimson aura for Vasily) */}
      {isVasily ? (
        <>
          <motion.div
            animate={{
              opacity: [0.68, 0.95, 0.68],
              scale: [0.97, 1.04, 0.97],
            }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -inset-x-8 bottom-0 top-2 rounded-full blur-3xl pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(235, 34, 58, 0.62) 0%, rgba(185, 18, 38, 0.36) 44%, rgba(125, 10, 26, 0.14) 68%, transparent 80%)',
            }}
          />
          <motion.div
            animate={{
              opacity: [0.45, 0.78, 0.45],
              scale: [1.01, 0.96, 1.01],
            }}
            transition={{
              duration: 2.3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-x-0 bottom-4 top-6 rounded-full blur-xl pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 64, 86, 0.42) 0%, rgba(190, 20, 42, 0.22) 55%, transparent 78%)',
            }}
          />
        </>
      ) : (
        <div
          className={`absolute inset-x-2 bottom-6 top-8 rounded-full blur-3xl transition-opacity duration-300 pointer-events-none ${
            isSpeaking ? 'opacity-80' : 'opacity-45'
          }`}
          style={{
            background:
              atmosphere === 'calm'
                ? 'radial-gradient(circle, rgba(255, 240, 208, 0.34) 0%, transparent 72%)'
                : 'radial-gradient(circle, rgba(215, 200, 230, 0.22) 0%, rgba(196, 42, 68, 0.14) 48%, transparent 72%)',
          }}
        />
      )}

      {/* Static framing container with smooth emotion crossfade */}
      <div className="relative h-full aspect-[3/4] flex items-end justify-center">
        <AnimatePresence mode="sync">
          <motion.img
            key={spriteUrl}
            src={spriteUrl}
            alt={displayName}
            referrerPolicy="no-referrer"
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="absolute inset-0 h-full w-full object-contain object-bottom"
            style={{
              filter: isVasily
                ? 'drop-shadow(0 0 10px rgba(235, 38, 62, 0.9)) drop-shadow(0 0 26px rgba(200, 20, 44, 0.72)) drop-shadow(0 0 48px rgba(150, 12, 30, 0.55))'
                : atmosphere === 'calm'
                  ? 'drop-shadow(0 10px 18px rgba(24, 16, 8, 0.34))'
                  : 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.62))',
            }}
          />
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export const CharacterStage: React.FC<CharacterStageProps> = ({
  node,
  revealedAnna,
  isHidden,
}) => {
  const direction = resolveStageDirection(node);
  const isNarration = !node.speakerId;
  const ksyushaSpeaking = node.speakerId === 'ksyusha';
  const rightSpeaking =
    Boolean(direction.rightCharacterId) &&
    node.speakerId === direction.rightCharacterId;
  const isSoloKsyusha = !direction.rightCharacterId;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none transition-opacity duration-300 ${
        isHidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <AnimatePresence>
        {direction.showLeftKsyusha && !isHidden && (
          <CharacterSlot
            key="slot-left-ksyusha"
            characterId="ksyusha"
            mood={direction.ksyushaMood}
            side="left"
            isSolo={isSoloKsyusha}
            isSpeaking={ksyushaSpeaking}
            isNarration={isNarration}
            atmosphere={node.atmosphere}
            revealedAnna={revealedAnna}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {direction.rightCharacterId && !isHidden && (
          <CharacterSlot
            key={`slot-right-${direction.rightCharacterId}`}
            characterId={direction.rightCharacterId}
            mood={direction.rightMood}
            side={direction.rightSide}
            isSolo={false}
            isSpeaking={rightSpeaking}
            isNarration={isNarration}
            atmosphere={node.atmosphere}
            revealedAnna={revealedAnna}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
