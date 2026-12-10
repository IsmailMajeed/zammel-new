'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureScrollTrigger() {
  if (typeof window === 'undefined') return;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.defaults({ pinReparent: false });
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
}

export function teardownScrollTriggers() {
  if (typeof window === 'undefined') return;
  ensureScrollTrigger();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}
