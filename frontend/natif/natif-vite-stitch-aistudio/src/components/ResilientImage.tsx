import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'apartment',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  React.useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-variant via-light-surface-container-low to-light-surface-container text-light-primary p-6 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-4xl opacity-80" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-label text-label-sm text-light-on-surface-variant max-w-xs">
          {alt}
        </span>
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
}
