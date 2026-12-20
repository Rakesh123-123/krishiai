import React, { useState } from 'react';

type LogoSize = 'xs' | 'sm' | 'md' | 'lg';

const FARMER_LOGO_SRC = '/assets/aistudio/Farmer_logo_365f5d6b.jpg';

const SIZE_CLASSES: Record<LogoSize, string> = {
  xs: 'w-8 h-8',
  sm: 'w-10 h-10',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

export function BrandLogo({
  size = 'md',
  className = '',
}: {
  size?: LogoSize;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-full bg-[#FAFCF8] shrink-0 ring-1 ring-emerald-900/20 dark:ring-white/30 shadow-xs ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgFailed ? (
        <img
          src={FARMER_LOGO_SRC}
          alt="KrishiAI Farmer logo"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-0.5"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="w-4/5 h-4/5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M32 52V24M32 42C22 40 16 32 16 20C24 20 30 26 32 34M32 42C42 40 48 32 48 20C40 20 34 26 32 34"
            stroke="#718F72"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="14" r="4" fill="#718F72" />
        </svg>
      )}
    </span>
  );
}
