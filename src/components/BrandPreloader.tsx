import { useEffect, useState } from 'react';
import { CLIENT_PROFILE } from '../data/greenhouseData';

interface BrandPreloaderProps {
  onComplete?: () => void;
}

function shouldSkipPreloader(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return true;
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

export function BrandPreloader({ onComplete }: BrandPreloaderProps) {
  const [hidden, setHidden] = useState<boolean>(() => shouldSkipPreloader());
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (hidden) {
      onComplete?.();
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 520);

    const hideTimer = window.setTimeout(() => {
      setHidden(true);
      onComplete?.();
    }, 820);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [hidden, onComplete]);

  if (hidden) return null;

  return (
    <div
      data-testid="brand-preloader"
      data-cursor-theme="dark"
      aria-label="Loading Rex Media Growth Proposal"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#093B32] px-6 text-center transition-opacity duration-300 print:hidden ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <img
        src="./assets/brand/rex-media-logo-light.png"
        alt="Rex Media"
        className="h-14 sm:h-16 w-auto object-contain select-none"
      />
      <p className="mt-5 text-xs uppercase tracking-[0.22em] text-[#E5C6A0]">
        {CLIENT_PROFILE.brandName} · Commercial Growth Proposal
      </p>
      <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/15">
        <div
          className={`h-full bg-[#FFCA28] transition-all duration-500 ease-out ${
            fading ? 'w-full' : 'w-3/4'
          }`}
        />
      </div>
    </div>
  );
}
