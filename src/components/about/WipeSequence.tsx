'use client';
// About page signature: "the smoke parts". A pane of vapor sits beside the shipping sequence. As
// each step scrolls past, one band of smoke is pushed aside to show that step's drawing (ID check,
// plain box, doorstep signature), so by the last step the whole pane is clear. One driver (section scroll progress, 0..1) sets --wipe on the section; every band and
// step marker reads that one variable in CSS. The smoke itself drifts slowly at rest.
// Without JS or under reduced motion --wipe stays at its CSS default of 1: the smoke has parted.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePage } from '@/engine/next';
import { prefersReducedMotion } from '@/engine/env';

type Step = { title: string; body: React.ReactNode; art: React.ReactNode };

export function WipeSequence({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    el.style.setProperty('--wipe', '0');
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 65%',
      end: 'bottom 75%',
      scrub: 0.6,
      onUpdate: (self) => el.style.setProperty('--wipe', self.progress.toFixed(4)),
    });
    return () => { st.kill(); el.style.removeProperty('--wipe'); };
  });

  return (
    <div className="wipe" ref={ref} style={{ ['--n' as string]: steps.length }}>
      <figure className="wipe__pane">
        <div className="wipe__art">{steps.map((s) => <div key={s.title} className="wipe__cell">{s.art}</div>)}</div>
        <span className="wipe__smoke" aria-hidden="true"><span className="wipe__plume" /></span>
      </figure>
      <ol className="wipe__steps" role="list">
        {steps.map((s, i) => (
          <li key={s.title} className="wipe__step" style={{ ['--i' as string]: i }}>
            <span className="wipe__n" aria-hidden="true">{i + 1}</span>
            <h3 className="wipe__h">{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
