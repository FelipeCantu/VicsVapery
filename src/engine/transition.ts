// Page transitions: the water fills the screen from the bottom (a gentle wave edge leading), the route
// swaps under it, then it drains down and the new page settles in.
import { gsap } from 'gsap';
import { ease, prefersReducedMotion } from './env';

export type Transition = {
  leave: (curtain: HTMLElement) => Promise<unknown> | gsap.core.Animation;
  enter: (curtain: HTMLElement) => Promise<unknown> | gsap.core.Animation;
};

const panel = (c: HTMLElement) => c.querySelector<HTMLElement>('.curtain__panel') || c;

let current: Transition = {
  leave: (c) => gsap.timeline()
    .set(c, { autoAlpha: 1 })
    .fromTo(panel(c), { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: ease.inOut }),
  enter: (c) => gsap.timeline()
    .to(panel(c), { yPercent: 100, duration: 0.75, ease: ease.inOut, delay: 0.05 })
    .set(c, { autoAlpha: 0 }),
};

const reduced: Transition = {
  leave: (c) => gsap.timeline().set(panel(c), { yPercent: 0 }).set(c, { autoAlpha: 1 }).fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.15 }),
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.15 }),
};

export const setTransition = (t: Transition) => { current = t; };
const pick = () => (prefersReducedMotion() ? reduced : current);
const curtain = () => document.getElementById('curtain') as HTMLElement;

export const playLeave = () => Promise.resolve(pick().leave(curtain()));
export const playEnter = () => Promise.resolve(pick().enter(curtain()));
