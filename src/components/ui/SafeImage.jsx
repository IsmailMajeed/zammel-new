'use client';

import { useCallback, useState } from 'react';
import NextImage from 'next/image';
import { Shirt } from 'lucide-react';

const SMALL_FRAME_WIDTH = 100;
const OPTIMIZED_HOSTS = new Set([
  'mettwear.com',
  'pxpfvjtzacuspiulpron.supabase.co',
]);

function isMissingOrPlaceholder(src) {
  if (!src || typeof src !== 'string') return true;
  const trimmed = src.trim();
  return !trimmed || trimmed.includes('placeholder-product');
}

function canOptimizeWithNextImage(src) {
  if (typeof src !== 'string') return true;
  if (src.startsWith('/')) return true;
  try {
    const parsed = new URL(src);
    return OPTIMIZED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function hasImageAlreadyFailed(img) {
  if (!img || !img.complete || img.naturalWidth !== 0) return false;
  return img.getAttribute ? Boolean(img.getAttribute('src')) : true;
}

const FALLBACK_GRADIENT = [
  'radial-gradient(120% 90% at 85% 10%, rgba(232, 210, 181, 0.72) 0%, transparent 55%)',
  'radial-gradient(90% 80% at 10% 100%, rgba(89, 9, 7, 0.14) 0%, transparent 60%)',
  'linear-gradient(160deg, #F6F3EB 0%, #EAE5D9 100%)',
].join(', ');

export function ImageFallback({
  alt = 'Garment image unavailable',
  fill = false,
  width,
  height,
  compact,
  className = '',
  style,
}) {
  const isCompact =
    compact ?? (typeof width === 'number' && width < SMALL_FRAME_WIDTH);

  return (
    <div
      role="img"
      aria-label={alt}
      style={{
        ...style,
        ...(!fill && width ? { width } : {}),
        ...(!fill && height ? { height } : {}),
        background: FALLBACK_GRADIENT,
      }}
      className={`${
        fill ? 'absolute inset-0' : 'relative'
      } flex flex-col items-center justify-center overflow-hidden select-none ${className}`.trim()}
    >
      {/* Smooth layered contour waves inspired by ilborghista Segnaposto */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[44%] w-full"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0 80 C60 40 110 50 160 70 C210 90 250 40 310 45 C350 48 380 60 400 66 L400 120 L0 120Z"
          fill="#E8D2B5"
          opacity="0.72"
        />
        <path
          d="M0 100 C70 70 130 85 190 92 C250 99 300 75 360 80 C380 82 392 86 400 88 L400 120 L0 120Z"
          fill="#590907"
          opacity="0.14"
        />
      </svg>

      <span
        className={`relative z-10 mb-[8%] flex shrink-0 items-center justify-center rounded-full text-burgundy ${
          isCompact ? 'h-10 w-10' : 'h-16 w-16'
        }`}
        style={{
          background: 'rgba(255, 255, 255, 0.86)',
          boxShadow: '0 6px 18px rgba(89, 9, 7, 0.12)',
        }}
      >
        <Shirt size={isCompact ? 18 : 28} strokeWidth={1.6} aria-hidden="true" />
      </span>
    </div>
  );
}

export default function SafeImage({
  src,
  alt = '',
  fill,
  width,
  height,
  style,
  className = '',
  compact,
  onError,
  unoptimized,
  ...rest
}) {
  const srcKey = typeof src === 'string' ? src.trim() : src?.src || null;
  const [failedSrc, setFailedSrc] = useState(null);

  const handleError = useCallback(
    (event) => {
      if (onError) {
        onError(event);
        return;
      }
      if (srcKey) {
        setFailedSrc(srcKey);
      }
    },
    [onError, srcKey]
  );

  const attachRef = useCallback(
    (img) => {
      if (!onError && srcKey && img && hasImageAlreadyFailed(img)) {
        setFailedSrc(srcKey);
      }
    },
    [onError, srcKey]
  );

  if (isMissingOrPlaceholder(srcKey) || (!onError && failedSrc === srcKey)) {
    return (
      <ImageFallback
        alt={alt || 'Garment preview'}
        fill={Boolean(fill)}
        width={width}
        height={height}
        compact={compact}
        style={style}
      />
    );
  }

  const shouldBypassOptimizer =
    unoptimized ?? (typeof src === 'string' && !canOptimizeWithNextImage(src));

  return (
    <NextImage
      {...rest}
      ref={attachRef}
      src={src}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      style={style}
      className={className}
      unoptimized={shouldBypassOptimizer}
      onError={handleError}
    />
  );
}
