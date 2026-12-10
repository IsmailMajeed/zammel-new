'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import ZammelLogoSvg from '@/components/brand/ZammelLogoSvg';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const MIN_BRAND_ANIMATION_MS = 1050;
const ASSET_TIMEOUT_MS = 2200;
const BRAND_LETTERS = ['Z', 'A', 'M', 'M', 'E', 'L'];

let hasPreloadedInSession = false;

function resetViewportTop() {
  if (typeof window === 'undefined') return;
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  window.__lenis?.scrollTo?.(0, { immediate: true });
}

export default function ZammelPreloader({ onComplete }) {
  const [isDone, setIsDone] = useState(() => {
    if (typeof window !== 'undefined') {
      return Boolean(window.__zammel_preloaded || hasPreloadedInSession);
    }
    return false;
  });

  const [showLoaderBar, setShowLoaderBar] = useState(false);
  const [loadProgress, setLoadProgress] = useState(14);

  const rootRef = useRef(null);
  const brandRef = useRef(null);
  const emblemRef = useRef(null);
  const wordmarkWrapRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;

    if (hasPreloadedInSession || window.__zammel_preloaded) {
      hasPreloadedInSession = true;
      window.__zammel_preloaded = true;
      document.body.style.overflow = '';
      onCompleteRef.current?.();
      return undefined;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPreloadedInSession = true;
      window.__zammel_preloaded = true;
      document.body.style.overflow = '';
      const frame = requestAnimationFrame(() => {
        setIsDone(true);
        onCompleteRef.current?.();
      });
      return () => cancelAnimationFrame(frame);
    }

    let cancelled = false;
    let assetsResolved = false;
    const timers = [];

    resetViewportTop();
    document.body.style.overflow = 'hidden';

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(() => {
            if (!cancelled) setLoadProgress((p) => Math.max(p, 75));
          })
        : Promise.resolve();

    const docReady = new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
        return;
      }
      const onLoad = () => {
        window.removeEventListener('load', onLoad);
        resolve();
      };
      window.addEventListener('load', onLoad, { once: true });
    }).then(() => {
      if (!cancelled) setLoadProgress(100);
    });

    const timeoutGuard = new Promise((resolve) => {
      timers.push(setTimeout(resolve, ASSET_TIMEOUT_MS));
    });

    const assetsReady = Promise.race([
      Promise.all([fontsReady, docReady]),
      timeoutGuard,
    ]).then(() => {
      assetsResolved = true;
      if (!cancelled) setLoadProgress(100);
    });

    const ctx = gsap.context(() => {
      const seals = Array.from(
        emblemRef.current?.querySelectorAll('path[data-logo-path]') ?? []
      );

      seals.forEach((path) => {
        const len = Math.max(path.getTotalLength?.() || 180, 100);
        gsap.set(path, {
          strokeDasharray: len,
          strokeDashoffset: len,
          fillOpacity: 0,
        });
      });

      if (emblemRef.current) {
        gsap.set(emblemRef.current, {
          opacity: 0,
          scale: 0.86,
          y: 12,
        });
      }

      gsap.set('.zammel-preloader-char', { yPercent: 120, opacity: 0 });
      gsap.set('.zammel-preloader-sub', { y: 8, opacity: 0 });
      gsap.set('.zammel-preloader-rule', { scaleX: 0, opacity: 0 });

      const tl = gsap.timeline();

      tl.to(
        emblemRef.current,
        { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: 'power3.out' },
        0.04
      );

      if (seals.length) {
        tl.to(
          seals,
          {
            strokeDashoffset: 0,
            duration: 0.56,
            stagger: 0.08,
            ease: 'power3.inOut',
          },
          0.06
        );
        tl.to(
          seals,
          {
            fillOpacity: 1,
            duration: 0.28,
            stagger: 0.05,
            ease: 'power2.out',
          },
          0.42
        );
      }

      tl.to(
        '.zammel-preloader-char',
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.38,
          stagger: 0.035,
          ease: 'power3.out',
        },
        0.54
      );

      tl.to(
        '.zammel-preloader-rule',
        { scaleX: 1, opacity: 1, duration: 0.36, ease: 'power3.out' },
        0.72
      );

      tl.to(
        '.zammel-preloader-sub',
        { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' },
        0.78
      );
    }, rootRef);

    const barTimer = setTimeout(() => {
      if (!cancelled && !assetsResolved) {
        setShowLoaderBar(true);
        setLoadProgress((p) => Math.max(p, 55));
      }
    }, MIN_BRAND_ANIMATION_MS - 120);
    timers.push(barTimer);

    const minBrandPromise = new Promise((resolve) => {
      timers.push(setTimeout(resolve, MIN_BRAND_ANIMATION_MS));
    });

    void Promise.all([assetsReady, minBrandPromise]).then(() => {
      if (cancelled) return;
      hasPreloadedInSession = true;
      window.__zammel_preloaded = true;
      resetViewportTop();
      onCompleteRef.current?.();

      if (rootRef.current) {
        if (brandRef.current) {
          gsap.to(brandRef.current, {
            y: 20,
            opacity: 0,
            duration: 0.38,
            ease: 'power2.in',
            force3D: true,
          });
        }
        gsap.to(rootRef.current, {
          yPercent: -100,
          duration: 0.62,
          ease: 'power4.inOut',
          force3D: true,
          onComplete: () => {
            if (cancelled) return;
            document.body.style.overflow = '';
            setIsDone(true);
          },
        });
      } else {
        document.body.style.overflow = '';
        setIsDone(true);
      }
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      document.body.style.overflow = '';
      ctx.revert();
    };
  }, []);

  if (isDone) return null;

  return (
    <div
      ref={rootRef}
      aria-label="Loading Zammel"
      className="fixed inset-0 z-[100020] flex flex-col items-center justify-center bg-canvas text-ink select-none overflow-hidden px-6 border-b border-hairline will-change-transform"
    >
      <div
        ref={brandRef}
        className="relative flex flex-col items-center justify-center text-center will-change-transform"
      >
        <div
          ref={emblemRef}
          className="relative z-20 mb-4 flex items-center justify-center"
          style={{ opacity: 0 }}
        >
          <ZammelLogoSvg
            size={60}
            className="overflow-visible"
            accentColor="#590907"
            inkColor="#1A1917"
          />
        </div>

        <div ref={wordmarkWrapRef} className="overflow-hidden">
          <div className="flex items-baseline justify-center gap-[0.14em] font-sans text-2xl font-semibold tracking-[0.26em] text-ink sm:text-3xl md:text-4xl">
            {BRAND_LETTERS.map((letter, idx) => (
              <span
                key={`${letter}-${idx}`}
                className="inline-block overflow-hidden leading-none pb-[0.1em] -mb-[0.1em]"
              >
                <span
                  className="zammel-preloader-char inline-block"
                  style={{ opacity: 0 }}
                >
                  {letter}
                </span>
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-center gap-3">
            <span
              className="zammel-preloader-rule h-px w-8 sm:w-12 origin-right bg-burgundy/55"
              style={{ opacity: 0 }}
            />
            <p
              className="zammel-preloader-sub font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-burgundy"
              style={{ opacity: 0 }}
            >
              Heavyweight Fleece · Lahore
            </p>
            <span
              className="zammel-preloader-rule h-px w-8 sm:w-12 origin-left bg-burgundy/55"
              style={{ opacity: 0 }}
            />
          </div>
        </div>
      </div>

      {showLoaderBar && (
        <div
          aria-busy="true"
          aria-live="polite"
          className="mt-10 flex w-full max-w-[220px] flex-col items-center gap-2"
        >
          <div className="flex w-full items-center justify-between font-mono text-[10px] tracking-[0.14em] text-ink-muted">
            <span>Loading collection</span>
            <span className="tabular-nums">{loadProgress}%</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden bg-hairline">
            <div
              className="h-full origin-left bg-burgundy transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${Math.max(0.14, loadProgress / 100)})` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
