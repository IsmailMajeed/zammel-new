import React from 'react';

/**
 * Stencil-cut tailored streetwear Z monogram.
 * Three independent geometric primitives separated by 37deg negative-space seams
 * so GSAP traces each stroke cleanly before filling in the Preloader.
 */
export default function ZammelLogoSvg({
  className = '',
  size = 28,
  accentColor = '#590907',
  inkColor = '#1A1917',
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* 1. Upper Folded Wing */}
      <path
        data-logo-path="upper"
        d="M 10 13 H 36.5 L 29.2 22.7 H 10 Z"
        fill={inkColor}
        stroke={inkColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* 2. Central Burgundy Seam Sash */}
      <path
        data-logo-path="diagonal"
        d="M 41.2 13 H 54 L 22.8 51 H 10 Z"
        fill={accentColor}
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* 3. Lower Folded Wing */}
      <path
        data-logo-path="lower"
        d="M 34.8 41.3 H 54 V 51 H 27.5 Z"
        fill={inkColor}
        stroke={inkColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
