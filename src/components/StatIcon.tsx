import React from 'react';
import { Flame, Heart, Shield } from 'lucide-react';
import { ChoiceTone } from '../types/novel';

interface StatIconProps {
  tone: ChoiceTone;
  className?: string;
}

export const StatIcon: React.FC<StatIconProps> = ({
  tone,
  className = 'w-3.5 h-3.5',
}) => {
  if (tone === 'caring') {
    return <Heart className={className} aria-hidden="true" />;
  }
  if (tone === 'bold') {
    return <Flame className={className} aria-hidden="true" />;
  }
  return <Shield className={className} aria-hidden="true" />;
};
