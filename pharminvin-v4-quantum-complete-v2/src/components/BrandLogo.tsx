"use client";

import React from "react";

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}

export default function BrandLogo({
  size = 42,
  showWordmark = true,
  subtitle = "QUANTUM PHARMA OS",
}: BrandLogoProps) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-xl bg-gradient-to-tr from-violet-600/55 via-cyan-400/45 to-pink-500/40 blur-md"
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
            <linearGradient id="qGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="50%" stopColor="#00F0FF" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <linearGradient id="qCore" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#67E8F9" />
            </linearGradient>
          </defs>
          <path
            d="M32 3L57 17.5V46.5L32 61L7 46.5V17.5L32 3Z"
            fill="#070316"
            fillOpacity="0.95"
            stroke="url(#qGrad)"
            strokeWidth="2.5"
          />
          {/* 3D Isometric Cube Core + Medical Cross */}
          <path
            d="M27 16H37V27H48V37H37V48H27V37H16V27H27V16Z"
            fill="url(#qGrad)"
            fillOpacity="0.22"
            stroke="url(#qCore)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M14 32H23.5L27 23.5L32 41L36.5 27.5L40 32H50"
            stroke="#00F0FF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="9.5" r="2.6" fill="#00F0FF" />
          <circle cx="52" cy="21" r="2.2" fill="#EC4899" />
          <circle cx="12" cy="43" r="2.2" fill="#8B5CF6" />
        </svg>
      </div>

      {showWordmark && (
        <div className="leading-none">
          <div className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-violet-700 via-cyan-600 to-fuchsia-600 dark:from-white dark:via-cyan-200 dark:to-violet-300 bg-clip-text text-transparent">
            Pharminvin
          </div>
          <div className="mt-1 text-[10px] font-bold tracking-[0.22em] text-violet-600 dark:text-cyan-400 uppercase">
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
}
