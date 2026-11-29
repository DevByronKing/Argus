'use client';

import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  showGlow?: boolean;
}

/**
 * Emblema oficial do Argus (Opção #10 — Obsidian Squircle):
 * Squircle #080C14 com ápice alado "A" em branco puro e núcleo diamante ciano (#38BDF8).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 36,
  className = '',
  showGlow = false,
}) => {
  return (
    <div
      className={`relative shrink-0 flex items-center justify-center select-none ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-label="Logo Argus — Acelerador Cognitivo"
    >
      {showGlow && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none -z-10"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.38) 0%, rgba(37,99,235,0.22) 55%, transparent 75%)',
            filter: 'blur(12px)',
            transform: 'scale(1.25)',
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md transition-transform duration-300 hover:scale-105"
        role="img"
        aria-label="Argus"
      >
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="24"
          fill="#080C14"
          stroke="#334155"
          strokeWidth="2.5"
        />
        <path
          d="M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z"
          fill="#FFFFFF"
        />
        <path
          d="M50 38.5 L58 53 L50 67.5 L42 53 Z"
          fill="#38BDF8"
        />
      </svg>
    </div>
  );
};

export default BrandLogo;
