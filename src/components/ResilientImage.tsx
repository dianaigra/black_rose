import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  atmosphere?: 'calm' | 'mystic';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  atmosphere = 'mystic',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-4 text-center ${
          atmosphere === 'calm'
            ? 'bg-gradient-to-br from-[#e9e1d2] to-[#d6cbb7] text-[#4a3c2c]'
            : 'bg-gradient-to-br from-[#16111c] to-[#09070d] text-[#c7b8c4]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 opacity-50 mb-2" aria-hidden="true" />
        {fallbackTitle && (
          <span className="text-xs font-medium opacity-75">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
