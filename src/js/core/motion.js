// Motion engine: GSAP + ScrollTrigger + SplitText + Flip, driven by Lenis on desktop.
// Touch scrolling stays 100% native (syncTouch: false). Reduced motion = no Lenis.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'expo.out', duration: 1 });

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isDesktop = () => window.matchMedia('(min-width: 901px)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let lenis = null;
export const getLenis = () => lenis;

export function initScroll() {
  if (reduced) return null;
  if (!finePointer) {
    // Keep mobile/touch scrolling 100% native with zero Lenis overhead.
    gsap.ticker.lagSmoothing(500, 33);
    return null;
  }
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(500, 33);
  return lenis;
}

const headerOffset = () => {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
  return (parseFloat(v) || 72) + 12;
};

/** Smooth-scroll to a selector, element or y position. */
export function scrollTo(target, { immediate = false } = {}) {
  let el = target;
  if (typeof target === 'string') {
    if (target === '#top' || target === '#') el = 0;
    else el = document.querySelector(target);
  }
  if (el === null || el === undefined) return false;
  const offset = typeof el === 'number' ? 0 : -headerOffset();
  if (lenis) {
    lenis.scrollTo(el, { offset, immediate, duration: immediate ? 0 : 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else {
    const y = typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: immediate || reduced ? 'auto' : 'smooth' });
  }
  return true;
}

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

export { gsap, ScrollTrigger, SplitText, Flip };
