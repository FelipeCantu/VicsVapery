// Declarative motion through data attributes.
//   data-split="lines|words"   text condenses out of haze line by line (SplitText, stays accessible)
//   data-reveal="haze|up|clip" block reveal ("haze" = blur + fade, the site's verb)
//   data-intro                 play with the page intro instead of on scroll
//   data-delay="0.2"           extra delay (seconds)
// Every effect is skipped under reduced motion; CSS keeps content visible without JS.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ease, prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

function splitTween(el: HTMLElement, isIntro: boolean) {
  const type = el.dataset.split === 'words' ? 'words' : 'lines';
  const delay = parseFloat(el.dataset.delay || '0');
  const s = { tween: undefined as gsap.core.Tween | undefined, done: false, requested: false };
  SplitText.create(el, {
    type: type === 'lines' ? 'lines' : 'lines,words',
    autoSplit: true,
    linesClass: 'split-line',
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      if (s.done) return;
      const targets = type === 'lines' ? self.lines : self.words;
      s.tween = gsap.from(targets, {
        autoAlpha: 0,
        filter: 'blur(12px)',
        y: '0.18em',
        duration: 1.4,
        stagger: type === 'lines' ? 0.09 : 0.03,
        ease: ease.out,
        delay,
        clearProps: 'filter',
        paused: isIntro && !s.requested,
        onComplete: () => { s.done = true; },
        scrollTrigger: isIntro ? undefined : { trigger: el, start: 'top 90%', once: true },
      });
      return s.tween;
    },
  });
  return () => { s.requested = true; s.tween?.play(); };
}

function blockTween(el: HTMLElement, paused: boolean) {
  const kind = el.dataset.reveal || 'haze';
  const delay = parseFloat(el.dataset.delay || '0');
  gsap.set(el, { visibility: 'visible' });
  const scrollTrigger = paused ? undefined : { trigger: el, start: 'top 92%', once: true };
  if (kind === 'clip') {
    return gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: ease.out, delay, paused, scrollTrigger });
  }
  const from: gsap.TweenVars = kind === 'up' ? { y: 32, autoAlpha: 0 } : { autoAlpha: 0, filter: 'blur(14px)', y: 14 };
  return gsap.from(el, { ...from, duration: 1.2, ease: ease.out, delay, paused, scrollTrigger, clearProps: kind === 'up' ? 'transform' : 'filter,transform' });
}

/** Wire every reveal inside `root`. Returns the intro timeline (paused) for the page entrance. */
export function initReveals(root: ParentNode = document) {
  const intro = gsap.timeline({ paused: true });
  if (prefersReducedMotion()) return intro;
  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro');
    const play = splitTween(el, isIntro);
    if (isIntro) intro.add(play, 0);
  });
  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro');
    const t = blockTween(el, isIntro);
    if (isIntro) intro.add(() => { t.play(); }, 0);
  });
  return intro;
}
