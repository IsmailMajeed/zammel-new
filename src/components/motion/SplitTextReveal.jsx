'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ensureScrollTrigger } from '@/lib/scrollTriggerTeardown';

export default function SplitTextReveal({
  as: Tag = 'h1',
  text,
  className = '',
  delay = 0,
  stagger = 0.045,
  triggerOnScroll = false,
}) {
  const containerRef = useRef(null);
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wordInners = el.querySelectorAll('.split-word-inner');
    if (wordInners.length === 0) return undefined;

    if (prefersReducedMotion) {
      gsap.set(wordInners, { yPercent: 0, opacity: 1 });
      return undefined;
    }

    ensureScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordInners,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          delay,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform',
          ...(triggerOnScroll
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: 'top 88%',
                  once: true,
                },
              }
            : {}),
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, stagger, triggerOnScroll, text]);

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
        >
          <span className="split-word-inner inline-block will-change-transform">
            {word}
          </span>
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
