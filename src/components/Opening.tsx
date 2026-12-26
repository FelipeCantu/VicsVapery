'use client';
// First load, once per visit: a glass drop hangs over deep water with the pool inside it, the name
// writes itself across, then the drop falls and its splash opens the film across the whole screen.
// The class `is-opening` is set before first paint (layout.tsx) and only on the home page, so nothing
// flashes; the engine holds the hero entrance until OPENING_DONE. Any click, key or scroll skips it.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { createProgram, filmSources, filmTexture, GLSL_WATER, OPENING_CLASS, OPENING_DONE, SPLASH } from '@/engine/water';

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uRes; uniform float uTime, uAspect, uDrop, uRound, uRing, uFilmOn, uHit;
uniform sampler2D uFilm;
${GLSL_WATER}
vec2 cover(vec2 uv){
  float ra = uRes.x / uRes.y;
  return (uv - .5) * vec2(min(1., ra / uAspect), min(1., uAspect / ra)) + .5;
}
vec3 deepWater(vec2 q, vec2 push){
  vec3 c = mix(vec3(.008,.075,.17), vec3(.012,.25,.38), smoothstep(1.05, .0, length(q * vec2(.72, 1.))));
  float l = caustics((q + push) * 4.6, uTime);
  return c + vec3(.35,.85,.88) * l * .3 * smoothstep(1.15, .1, length(q));
}
// Drop outline, y up, origin at the belly. Round body, a neck that pinches to a point.
const float R = .2;
float drop(vec2 p){
  float ball = length(p) - R;
  float y = clamp(p.y / (R * 2.15), 0., 1.);
  float neck = R * .985 * pow(1. - y, 1.35) * (1. + y * .55);
  float body = mix(ball, (abs(p.x) - neck) * .72, smoothstep(0., R * .7, p.y));
  if (p.y > R * 2.15) body = length(p - vec2(0., R * 2.15));
  float h = clamp(.5 + .5 * (body - ball) / .05, 0., 1.);
  return mix(mix(body, ball, h) - .05 * h * (1. - h), ball, uRound);
}
void main(){
  float ra = uRes.x / uRes.y;
  vec2 q = (vUv - .5) * vec2(ra, 1.);
  float r = length(q);
  vec2 dir = q / max(r, 1e-4);

  // The splash: a wobbling front that pushes the water ahead of it.
  float a = atan(q.y, q.x);
  float edge = uRing * (1. + .018 * sin(a * 5. + uTime * 2.) + .009 * sin(a * 11. - uTime * 3.));
  float s = r - edge;
  float ripple = uHit > 0. ? sin(s * 34.) * exp(-max(s, 0.) * 5.) * smoothstep(-.02, .03, s) * exp(-uHit * .6) : 0.;
  vec3 col = deepWater(q, dir * ripple * .07);
  col += vec3(.5, .95, .95) * max(ripple, 0.) * .28;
  float alpha = 1.;

  // Inside the front the real page shows through; the front itself is a lens of film.
  if (uRing > 0.){
    float w = .055 + .05 * uRing;
    float k = clamp(-s / w, 0., 1.);
    if (s < 0.){
      float bend = (1. - k) * (1. - k);
      vec3 f = texture(uFilm, cover(vUv - dir * bend * .13 / vec2(ra, 1.))).rgb;
      float light = dot(dir, normalize(vec2(-.5, .85)));
      f += vec3(1.) * pow(1. - k, 5.) * (.35 + .5 * light);
      f *= 1. - .35 * smoothstep(.5, .0, abs(k - .32)) * (.5 - .5 * light);
      col = f;
      alpha = 1. - smoothstep(.72, 1., k);
    } else col = mix(col, vec3(.9, 1., 1.), smoothstep(.012, 0., s) * .8);
  }

  // The drop.
  if (uDrop > .001){
    vec2 p = (q - vec2(0., mix(-.075, 0., uRound))) / uDrop;
    p.x += sin(p.y * 7. + uTime * 1.7) * .006 * (1. - uRound);
    float d = drop(p), px = 1.5 / uRes.y / uDrop;
    float sh = drop(p + vec2(-.03, .06));
    col *= 1. - .5 * smoothstep(.1, -.08, sh);
    if (d < px){
      vec2 e = vec2(.03, 0.);
      vec2 g = vec2(drop(p + e.xy) - drop(p - e.xy), drop(p + e.yx) - drop(p - e.yx));
      g /= max(length(g), .045);
      g.x *= mix(1., .5 * smoothstep(0., .09, abs(p.x)), smoothstep(R * .3, R * 1.1, p.y)); // no crease down the neck
      float t = clamp(-d / (R * .8), 0., 1.);
      float slope = (1. - t) * (1. - t);
      vec2 look = p * vec2(1.05 / max(ra / uAspect, .62), 1.) * vec2(1. / uAspect, 1.) * 1.75;
      vec2 uv = vec2(.56, .47) + look - g * slope * vec2(.2, .3);
      vec3 f = texture(uFilm, uv).rgb;
      f = mix(vec3(.05, .55, .62), f, uFilmOn);
      f *= 1. - .62 * pow(1. - t, 3.2);
      float lit = dot(g, normalize(vec2(-.55, .83)));
      f += vec3(.95, 1., 1.) * pow(1. - t, 2.2) * smoothstep(.15, 1., lit) * .55;
      f += vec3(.55, 1., .95) * pow(1. - t, 1.6) * smoothstep(.35, 1., -lit) * .6;
      float glint = smoothstep(.055, .02, length((p - vec2(-.085, .07)) * mat2(.8,.6,-.6,.8) * vec2(1., 2.3)));
      f += glint * .85;
      f += smoothstep(.012, .004, length(p - vec2(-.045, .125))) * .7;
      col = mix(col, f, smoothstep(px, -px, d));
    }
  }
  o = vec4(col * alpha, alpha);
}`;

export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current, cv = canvas.current;
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      html.classList.remove(OPENING_CLASS);
      dispatchEvent(new Event(OPENING_DONE));
    };
    if (!html.classList.contains(OPENING_CLASS)) return;
    const P = el && cv ? createProgram(cv, FRAG) : null;
    if (!P || !el || !cv) { finish(); return; }

    const { gl, u } = P;
    const film = filmTexture(gl);
    const s = { drop: 0, round: 0, ring: 0, film: 0, hit: 0 };
    let time = 2;
    const resize = () => {
      const k = Math.min(1, 1500 / innerWidth) * (innerWidth < 768 ? Math.min(2, devicePixelRatio) * 0.7 : 1);
      cv.width = Math.round(innerWidth * k);
      cv.height = Math.round(innerHeight * k);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u('uRes'), cv.width, cv.height);
    };
    resize();
    addEventListener('resize', resize);
    const src = filmSources();
    const render = (_t: number, dt: number) => {
      time += Math.min(dt, 64) / 1000;
      if (s.hit > 0) s.hit += Math.min(dt, 64) / 1000;
      const on = film.update(src.video, src.still);
      s.film += ((on ? 1 : 0) - s.film) * 0.12;
      gl.uniform1f(u('uTime'), time);
      gl.uniform1f(u('uAspect'), film.aspect);
      gl.uniform1f(u('uDrop'), s.drop);
      gl.uniform1f(u('uRound'), s.round);
      gl.uniform1f(u('uRing'), s.ring);
      gl.uniform1f(u('uFilmOn'), s.film);
      gl.uniform1f(u('uHit'), s.hit);
      P.draw();
    };
    gsap.ticker.add(render);

    const name = el.querySelector('.opening__name'), caps = el.querySelector('.opening__caps'), wave = el.querySelector('.opening__wave path');
    const far = Math.hypot(innerWidth / innerHeight, 1) / 2 + 0.3;
    const full = innerWidth < 768 ? 0.92 : 1.12;
    const tl = gsap.timeline({ onComplete: end })
      .to(s, { drop: full, duration: 1.2, ease: 'elastic.out(1, 0.62)' }, 0.1)
      .fromTo(name, { clipPath: 'inset(-30% 100% -30% -5%)' }, { clipPath: 'inset(-30% -8% -30% -5%)', duration: 1.15, ease: 'power2.inOut' }, 0.55)
      .set(wave, { autoAlpha: 1 }, 1.15)
      .fromTo(wave, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 1.15)
      .fromTo(caps, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 1.4)
      .addLabel('fall', 2.35)
      .to([name, caps, wave], { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 'fall')
      .to(s, { drop: full * 1.08, duration: 0.22, ease: 'sine.out' }, 'fall-=0.1')
      .to(s, { drop: 0.06, round: 1, duration: 0.42, ease: 'power3.in' }, 'fall+=0.12')
      .addLabel('hit', 'fall+=0.54')
      .set(s, { drop: 0, hit: 0.001, ring: 0.02 }, 'hit')
      .call(() => { dispatchEvent(new Event(SPLASH)); }, [], 'hit')
      .to(s, { ring: far, duration: 1.35, ease: 'power2.inOut' }, 'hit')
      .call(finish, [], 'hit+=0.75');

    function end() {
      finish();
      el!.style.display = 'none';
      gsap.ticker.remove(render);
      removeEventListener('resize', resize);
      unskip();
      P!.destroy();
    }
    const skip = () => { if (tl.time() < tl.labels.fall - 0.1) tl.seek('fall-=0.1'); };
    const events = ['pointerdown', 'wheel', 'keydown', 'touchmove'] as const;
    const unskip = () => events.forEach((e) => removeEventListener(e, skip));
    events.forEach((e) => addEventListener(e, skip, { passive: true }));
    el.classList.add('is-live');
    return () => { if (tl.progress() < 1) { tl.kill(); end(); } };
  }, []);

  return (
    <div ref={root} className="opening" aria-hidden="true">
      <canvas ref={canvas} className="opening__gl" />
      <div className="opening__logo">
        <span className="opening__name">Saltglass</span>
        <svg className="opening__wave" viewBox="0 0 120 12" focusable="false">
          <path pathLength={1} d="M2 7c9-6 17-6 26 0s17 6 26 0 17-6 26 0 17 6 26 0 9-4 12-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="opening__caps">Pool &amp; Spa</span>
      </div>
    </div>
  );
}
