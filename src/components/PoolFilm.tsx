'use client';
// The hero film: a real backyard pool from above. Two jobs.
//  1. The film's water is live: the pointer or a finger sends ripples through it, and only through the
//     water (the shader finds the pool by color, so the stone and the palms hold still).
//  2. On scroll the film leaves the hero and settles into the frame in the next section, still playing.
// Without WebGL the plain video plays; under reduced motion the still shows and nothing travels.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { createProgram, dive, FILM_READY, filmTexture, SPLASH } from '@/engine/water';

const MAX_DROPS = 10;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uRes; uniform float uTime; uniform float uAspect;
uniform vec4 uDrops[${MAX_DROPS}];
uniform sampler2D uFilm;
vec2 cover(vec2 uv){
  float ra = uRes.x / uRes.y;
  return (uv - .5) * vec2(min(1., ra / uAspect), min(1., uAspect / ra)) + .5;
}
float wet(vec3 c){ return smoothstep(.12, .4, (c.b - c.r) / (c.b + .12)); }
void main(){
  float ra = uRes.x / uRes.y;
  vec2 q = vec2(vUv.x * ra, 1. - vUv.y);
  vec2 disp = vec2(0.); float ring = 0.;
  for (int k = 0; k < ${MAX_DROPS}; k++){
    vec4 d = uDrops[k];
    float age = uTime - d.z;
    if (d.w <= 0. || age < 0. || age > 3.6) continue;
    vec2 dv = q - vec2(d.x * ra, d.y);
    float r = length(dv), front = age * .36;
    float w = sin((r - front) * 58.) * exp(-abs(r - front) * 13.) * exp(-age * 1.1) * d.w;
    disp += normalize(dv + 1e-5) * w; ring += w;
  }
  vec2 uv = cover(vUv);
  float m = wet(texture(uFilm, uv).rgb);
  vec3 col = texture(uFilm, uv + vec2(disp.x / ra, -disp.y) * .02 * m).rgb;
  col += (vec3(.75, 1., .98) * max(ring, 0.) * .3 - vec3(.2, .16, .12) * max(-ring, 0.)) * m;
  o = vec4(col, 1.);
}`;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function PoolFilm() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const still = useRef<HTMLImageElement>(null);

  // The film itself. Phones get the upright cut. Loaded here so reduced motion never downloads it.
  useEffect(() => {
    const v = video.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.src = matchMedia('(max-width: 767px)').matches ? '/film/pool-m.mp4' : '/film/pool.mp4';
    v.muted = true;
    const onReady = () => { root.current?.classList.add('is-playing'); dispatchEvent(new Event(FILM_READY)); };
    v.addEventListener('playing', onReady, { once: true });
    v.play().catch(() => { /* autoplay refused (low-power mode): the still stays */ });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '100px' });
    io.observe(root.current!);
    return () => { io.disconnect(); v.removeEventListener('playing', onReady); v.pause(); v.removeAttribute('src'); v.load(); };
  }, []);

  // Travel: hero frame -> the frame in the next section. Transform and clip only.
  useEffect(() => {
    const el = root.current;
    const wrap = el?.parentElement;
    const slot = wrap?.querySelector<HTMLElement>('[data-film-slot]');
    if (!el || !wrap || !slot || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const scrim = el.querySelector<HTMLElement>('.water__scrim')!;
    const box = { w: 1, h: 1, x: 0, y: 0, sw: 1, sh: 1, end: 1 };
    const measure = () => {
      const a = wrap.getBoundingClientRect(), b = slot.getBoundingClientRect();
      Object.assign(box, { w: el.offsetWidth, h: el.offsetHeight, x: b.left - a.left, y: b.top - a.top, sw: b.width, sh: b.height });
      const top = a.top + scrollY;
      box.end = Math.max(1, top + box.y + box.sh / 2 - innerHeight / 2);
      last = -1;
    };
    let last = -1;
    const place = () => {
      const p = Math.min(1, Math.max(0, scrollY / box.end));
      dive.p = p;
      if (p === last) return;
      last = p;
      const e = smooth(0.08, 0.96, p);
      const s1 = Math.max(box.sw / box.w, box.sh / box.h);
      const s = mix(1, s1, e);
      const cx = mix(0, (box.w - box.sw / s1) / 2, e), cy = mix(0, (box.h - box.sh / s1) / 2, e);
      const x = mix(0, box.x, e) - cx * s, y = mix(0, box.y, e) - cy * s;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      el.style.clipPath = `inset(${cy}px ${cx}px round ${mix(0, 14, e) / s}px)`;
      scrim.style.opacity = String(1 - smooth(0.1, 0.6, p));
      wrap.style.setProperty('--arrive', String(smooth(0.84, 0.99, p)));
      wrap.style.setProperty('--leave', String(1 - smooth(0.1, 0.3, p)));
    };
    measure();
    dive.active = true;
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    ro.observe(slot);
    addEventListener('resize', measure);
    gsap.ticker.add(place);
    return () => {
      dive.active = false;
      dive.p = 0;
      ro.disconnect();
      removeEventListener('resize', measure);
      gsap.ticker.remove(place);
    };
  }, []);

  // Ripples in the film's water.
  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const P = createProgram(cv, FRAG);
    if (!P) return;
    const { gl, u } = P;
    const film = filmTexture(gl);
    const drops = new Float32Array(MAX_DROPS * 4);
    let head = 0, time = 0, visible = true, shown = false;
    const addDrop = (x: number, y: number, s: number) => {
      drops.set([x, y, time, s], head * 4);
      head = (head + 1) % MAX_DROPS;
    };
    const resize = () => {
      const k = Math.min(1, 1600 / el.offsetWidth) * (el.offsetWidth < 768 ? Math.min(2, devicePixelRatio) * 0.75 : 1);
      cv.width = Math.round(el.offsetWidth * k);
      cv.height = Math.round(el.offsetHeight * k);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u('uRes'), cv.width, cv.height);
    };
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r.width, r.height] as const;
    };
    let prev = { x: -1, y: -1, t: 0 };
    const onMove = (e: PointerEvent) => {
      const [x, y, w, h] = at(e), now = performance.now();
      if (now - prev.t < 80 || Math.hypot((x - prev.x) * w, (y - prev.y) * h) < 24) return;
      prev = { x, y, t: now };
      addDrop(x, y, 0.5);
    };
    const onDown = (e: PointerEvent) => { const [x, y] = at(e); addDrop(x, y, 1); };
    const onSplash = () => { addDrop(0.5, 0.5, 1.6); gsap.delayedCall(0.22, () => addDrop(0.5, 0.5, 1)); };
    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      time += Math.min(dt, 64) / 1000;
      if (!film.update(video.current, still.current)) return;
      gl.uniform1f(u('uTime'), time);
      gl.uniform1f(u('uAspect'), film.aspect);
      gl.uniform4fv(u('uDrops'), drops);
      P.draw();
      if (!shown) { shown = true; el.classList.add('is-gl'); }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '60px' });
    io.observe(el);
    gsap.ticker.add(tick);
    const zone = el.parentElement!;
    zone.addEventListener('pointermove', onMove, { passive: true });
    zone.addEventListener('pointerdown', onDown, { passive: true });
    addEventListener(SPLASH, onSplash);
    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerdown', onDown);
      removeEventListener(SPLASH, onSplash);
      el.classList.remove('is-gl');
      P.destroy();
    };
  }, []);

  return (
    <div ref={root} className="film" aria-hidden="true">
      <picture>
        <source media="(max-width: 767px)" srcSet="/film/pool-m.webp" />
        <img ref={still} className="film__still" src="/film/pool.webp" width={1600} height={900} alt="" fetchPriority="high" decoding="async" />
      </picture>
      <video ref={video} className="film__video" muted loop playsInline preload="none" tabIndex={-1} />
      <canvas ref={canvas} className="film__gl" />
      <div className="water__scrim" />
    </div>
  );
}
