'use client';

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import SafeImage, { ImageFallback } from '@/components/ui/SafeImage';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

export default function ProductGallery({
  images = [],
  title = 'Product image',
  selectedIndex = 0,
  onSelectIndex,
  badge = null,
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const safeImages = Array.isArray(images) && images.length > 0 ? images : [];
  const activeIndex =
    safeImages.length > 0 ? Math.min(selectedIndex, safeImages.length - 1) : 0;

  const setIndex = useCallback(
    (next) => {
      if (safeImages.length === 0) return;
      const normalized = ((next % safeImages.length) + safeImages.length) % safeImages.length;
      onSelectIndex?.(normalized);
    },
    [safeImages.length, onSelectIndex]
  );

  // Lock page + Lenis scroll whenever lightbox modal is open
  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.__lenis?.stop?.();

    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setIndex(activeIndex + 1);
      if (e.key === 'ArrowLeft') setIndex(activeIndex - 1);
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.__lenis?.start?.();
    };
  }, [lightboxOpen, activeIndex, setIndex]);

  if (safeImages.length === 0) {
    return (
      <div className="relative aspect-[4/5] rounded-xl border border-hairline bg-surface-muted overflow-hidden">
        <ImageFallback alt={title} fill />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Main Viewport */}
      <div className="relative aspect-[4/5] rounded-xl border border-hairline bg-surface-muted overflow-hidden group">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={safeImages[activeIndex]}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full cursor-zoom-in"
            onClick={() => setLightboxOpen(true)}
          >
            <SafeImage
              src={safeImages[activeIndex]}
              alt={`${title} view ${activeIndex + 1}`}
              fill
              priority={activeIndex === 0}
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </motion.div>
        </AnimatePresence>

        {badge && <div className="absolute top-4 left-4 z-10">{badge}</div>}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Expand image"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface/90 text-ink opacity-100 sm:opacity-0 transition-opacity duration-200 sm:group-hover:opacity-100 focus:opacity-100"
        >
          <Expand className="w-4 h-4" strokeWidth={1.5} />
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex(activeIndex - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface/90 text-ink transition-colors hover:bg-surface"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setIndex(activeIndex + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface/90 text-ink transition-colors hover:bg-surface"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <span className="spec-label absolute bottom-3 right-3 z-10 rounded bg-canvas/90 px-2 py-1 text-ink">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(safeImages.length).padStart(2, '0')}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {safeImages.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setIndex(index)}
              aria-label={`Select view ${index + 1}`}
              className={`relative aspect-square rounded-lg overflow-hidden border transition-colors ${
                activeIndex === index
                  ? 'border-obsidian ring-1 ring-obsidian'
                  : 'border-hairline opacity-75 hover:opacity-100'
              }`}
            >
              <SafeImage
                src={src}
                alt={`${title} thumbnail ${index + 1}`}
                fill
                compact
                className="object-cover"
                sizes="100px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox (Portaled to body to escape sticky stacking contexts) */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] flex flex-col justify-between bg-black/90 backdrop-blur-md p-4 sm:p-6 md:p-8 overscroll-contain"
                onClick={() => setLightboxOpen(false)}
              >
            {/* Lightbox Top Bar */}
            <div
              className="flex items-center justify-between gap-4 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="spec-label rounded-full bg-white/10 px-3 py-1 text-white/90">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(safeImages.length).padStart(2, '0')}
                </span>
                <p className="text-sm font-medium text-white/85 truncate">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen gallery"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Lightbox Centered Image Stage */}
            <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
              {safeImages.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(activeIndex - 1);
                  }}
                  aria-label="Previous image"
                  className="absolute left-0 sm:left-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-black/85"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                </button>
              )}

              <div
                className="relative w-full max-w-3xl h-full max-h-[72vh] rounded-2xl overflow-hidden border border-white/15 bg-black/40"
                onClick={(e) => e.stopPropagation()}
              >
                <SafeImage
                  src={safeImages[activeIndex]}
                  alt={`${title} fullscreen view ${activeIndex + 1}`}
                  fill
                  className="object-contain"
                  sizes="90vw"
                />
              </div>

              {safeImages.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(activeIndex + 1);
                  }}
                  aria-label="Next image"
                  className="absolute right-0 sm:right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-black/85"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {/* Lightbox Thumbnail Switcher */}
            {safeImages.length > 1 ? (
              <div
                className="flex items-center justify-center gap-2 overflow-x-auto pb-1"
                onClick={(e) => e.stopPropagation()}
              >
                {safeImages.map((src, index) => (
                  <button
                    key={`lb-${src}-${index}`}
                    type="button"
                    onClick={() => setIndex(index)}
                    aria-label={`Fullscreen view ${index + 1}`}
                    className={`relative h-14 w-12 shrink-0 rounded-lg overflow-hidden border transition-opacity ${
                      activeIndex === index
                        ? 'border-cream opacity-100 ring-1 ring-cream'
                        : 'border-white/20 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <SafeImage
                      src={src}
                      alt={`${title} view ${index + 1}`}
                      fill
                      compact
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="h-4" />
            )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
