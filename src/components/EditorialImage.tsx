import { useState } from 'react';
import { MEDIA_ASSETS } from '../data/assets';
import type { MediaDomain } from '../types/game';

interface EditorialImageProps {
  domain: MediaDomain;
  className?: string;
  imgClassName?: string;
  showCaption?: boolean;
  captionOverride?: string;
  children?: React.ReactNode;
}

export function EditorialImage({
  domain,
  className = '',
  imgClassName = '',
  showCaption = false,
  captionOverride,
  children,
}: EditorialImageProps) {
  const asset = MEDIA_ASSETS[domain];
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`relative overflow-hidden bg-gradient-to-br ${asset.fallbackClass} ${className}`}>
      {!failed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#E8E5DC]">
          <svg
            width="44"
            height="44"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
            className="mb-3 opacity-60"
          >
            <path d="M8 38H40M11 38V22M19 38V22M29 38V22M37 38V22M6 22H42L24 10L6 22Z" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="font-serif text-sm opacity-80">{captionOverride ?? asset.caption}</span>
        </div>
      )}
      {children}
      {showCaption && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/72 via-black/32 to-transparent"
          />
          <figcaption className="absolute inset-x-0 bottom-0 px-5 py-3 text-xs text-white/90 tracking-[0.01em]">
            {captionOverride ?? asset.caption}
          </figcaption>
        </>
      )}
    </figure>
  );
}
