"use client";

import React from "react";

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}

export default function BrandLogo({
  size = 40,
  showWordmark = true,
  subtitle = "QUANTUM PHARMA OS",
}: BrandLogoProps) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-xl bg-gradient-to-tr from-violet-600/50 via-cyan-400/40 to-amber-400/30 blur-md"
          aria-hidden="true"
        />
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 drop-shadow-[0_0_14px_rgba(139,92,246,0.65)]"
        >
          <defs>
            <linearGradient
              id="pharminvinQuantum"
              x1="6"
              y1="6"
              x2="58"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="55%" stopColor="#00F0FF" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient
              id="pharminvinCore"
              x1="18"
              y1="14"
              x2="46"
              y2="50"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#A5F3FC" />
            </linearGradient>
          </defs>

          <path
            d="M32 4L55.5 17.5V46.5L32 60L8.5 46.5V17.5L32 4Z"
            fill="#070418"
            fillOpacity="0.94"
            stroke="url(#pharminvinQuantum)"
            strokeWidth="2.5"
          />
          <path
            d="M27 16H37V27H48V37H37V48H27V37H16V27H27V16Z"
            fill="url(#pharminvinQuantum)"
            fillOpacity="0.22"
            stroke="url(#pharminvinCore)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M14 32H24L27.5 23.5L32 41L36.5 27.5L39.5 32H50"
            stroke="#00F0FF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="10" r="2.6" fill="#00F0FF" />
          <circle cx="51" cy="21" r="2.3" fill="#F59E0B" />
          <circle cx="13" cy="43" r="2.3" fill="#A855F7" />
        </svg>
      </div>

      {showWordmark && (
        <div className="leading-none">
          <div className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-violet-700 via-cyan-600 to-amber-500 dark:from-white dark:via-cyan-200 dark:to-violet-300 bg-clip-text text-transparent">
            Pharminvin
          </div>
          <div className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-violet-600 dark:text-cyan-300/90 uppercase">
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
}
