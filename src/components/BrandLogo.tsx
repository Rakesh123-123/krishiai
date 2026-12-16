import React, { useState } from 'react';
import krishiLogoImg from '../assets/images/krishiai_logo_1797410092777.jpg';

type LogoSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<LogoSize, string> = {
  xs: 'w-8 h-8 rounded-lg',
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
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
      className={`inline-flex items-center justify-center overflow-hidden bg-[#14532d] shrink-0 ring-1 ring-emerald-900/15 dark:ring-emerald-200/20 ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgFailed ? (
        <img
          src={krishiLogoImg}
          alt="KrishiAI logo"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover scale-110"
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
            stroke="#22c55e"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 11C35 16 35 22 32 27C29 22 29 16 32 11Z"
            fill="#eab308"
          />
          <circle cx="22" cy="27" r="2.2" fill="#eab308" />
          <circle cx="42" cy="27" r="2.2" fill="#eab308" />
        </svg>
      )}
    </span>
  );
}
