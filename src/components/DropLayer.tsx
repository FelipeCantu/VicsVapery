'use client';
// One drop, all the way down the page. As the film leaves the hero a wave washes over the screen and
// drains; one drop stays behind, with the pool still inside it. It rolls down through the sections,
// fills each step of "How it works" as it passes, and lands in the last section, which fills up into a pool.
//
// Everything is a function of scroll position, so it runs backwards too. The path is read from the page:
//   data-drop="x y"         a stop, as fractions of the element's box
//   data-drop-r="40"        radius there in px (scaled down on phones)
//   data-drop-at="0.6"      how far down the screen the drop is when it gets there (default 0.5)
// The canvas sits above section backgrounds and photos and below all text.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { createProgram, dive, filmSources, filmTexture, GLSL_WATER } from '@/engine/water';

const N = 5;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uSize; uniform float uTime, uWash, uDrain, uPool, uAmp, uSplashX;
uniform vec3 uBlob[${N}];
uniform sampler2D uFilm; uniform float uFilmOn, uTall;
${GLSL_WATER}
float field(vec2 p){
  float d = length(p - uBlob[0].xy) - uBlob[0].z;
  for (int i = 1; i < ${N}; i++){
    if (uBlob[i].z < .5) continue;
    float e = length(p - uBlob[i].xy) - uBlob[i].z;
    float k = uBlob[0].z * .75 + 1.;
    float h = clamp(.5 + .5 * (e - d) / k, 0., 1.);
    d = mix(e, d, h) - k * h * (1. - h);
  }
  return d;
}
void over(inout vec4 c, vec3 rgb, float a){ c = vec4(rgb * a, a) + c * (1. - a); }
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uSize; // CSS px, y down
  float H = uSize.y;
  vec4 c = vec4(0.);

  // The pool the last section fills into: shallow, bright, light enough for dark text.
  if (uPool < H + 40.){
    float dx = p.x - uSplashX;
    float y = uPool + sin(p.x * .011 + uTime * 1.1) * 5. + sin(p.x * .023 - uTime * 1.6) * 3.
      + uAmp * sin(abs(dx) * .03 - uTime * 7.) * 26. * exp(-abs(dx) * .0035);
    float d = p.y - y;
    if (d > -2.){
      vec2 q = p / 130.;
      float l = caustics(q, uTime * .9);
      vec3 w = mix(vec3(.60, .925, .925), vec3(.42, .83, .87), smoothstep(0., 620., d));
      w += vec3(.4, .16, .14) * l * .62;
      w = mix(w, vec3(1.), smoothstep(7., 0., d) * .75);
      w *= 1. - .16 * smoothstep(5., 12., d) * smoothstep(30., 12., d);
      over(c, min(w, 1.), smoothstep(-1.5, .5, d));
    }
  }

  // The wash: water climbs the screen, then drains away and leaves the page wet for a moment.
  if (uWash > 0.){
    float lean = (p.x / uSize.x - .5) * H * mix(.24, -.2, uDrain);
    float y = H * (1.22 - uWash * 1.5) + lean + sin(p.x * .0058 + uTime * 1.3) * 26. + sin(p.x * .013 - uTime * 2.1) * 12.;
    y += (noise(vec2(p.x * .02, uTime * 1.2)) - .5) * 22.;
    float d = p.y - y;
    if (d > -2.){
      vec2 q = p / 165. + vec2(0., uTime * .12 + uWash * 1.6);
      float l = caustics(q, uTime * 1.3);
      vec3 w = mix(vec3(.16, .74, .76), vec3(.01, .27, .42), smoothstep(0., H * .95, d));
      w += vec3(.55, .9, .85) * l * .5;
      // Foam: a lace of thin threads that is dense at the edge and breaks up below it.
      float near = exp(-max(d, 0.) / 60.);
      vec2 fp = vec2(p.x, d) / 30. + vec2(uTime * .5, 0.);
      fp += (vec2(noise(fp * 1.7), noise(fp * 1.7 + 9.)) - .5) * 1.3;
      float lace = max(net(fp, uTime * 1.4), net(fp * 2.1 + 4., uTime * 1.8) * .8);
      float foam = clamp(exp(-max(d, 0.) / 9.) + lace * near * 1.1 + near * near * .3, 0., 1.);
      w = mix(w, vec3(.95, 1., 1.), foam * .95);
      float body = smoothstep(-2., 2., d);
      over(c, w, body * mix(.9, 1., smoothstep(0., 120., d)));
    }
  }

  // The drop.
  if (uBlob[0].z > .5){
    float R = uBlob[0].z, d = field(p);
    float shade = field(p - vec2(R * .22, R * .34));
    over(c, vec3(.03, .16, .27), .26 * smoothstep(R * .42, -R * .5, shade) * smoothstep(-1., 1., d));
    if (d < 1.){
      vec2 g = vec2(field(p + vec2(1., 0.)) - field(p - vec2(1., 0.)), field(p + vec2(0., 1.)) - field(p - vec2(0., 1.)));
      g /= max(length(g), 1e-4);
      float t = clamp(-d / (R * .92), 0., 1.), rim = 1. - t;
      vec2 v = (p - uBlob[0].xy) / R;
      vec2 span = vec2(uTall > .5 ? 2.87 : 1., 1.); // the phone cut is a narrower window on the same film
      vec2 uv = vec2(uTall > .5 ? .5 : .615, .43) + (vec2(v.x * .075, -v.y * .1) - vec2(g.x, -g.y) * rim * rim * vec2(.05, .07)) * span;
      vec3 f = mix(vec3(.08, .66, .7), texture(uFilm, uv).rgb, uFilmOn);
      f = mix(f, vec3(.1, .78, .8), .22);
      f *= 1. - .5 * pow(rim, 3.);
      float lit = dot(g, normalize(vec2(-.55, -.83)));
      f += vec3(.9, 1., 1.) * pow(rim, 2.4) * smoothstep(.2, 1., lit) * .6;
      f += vec3(.6, 1., .95) * pow(rim, 1.5) * smoothstep(.25, 1., -lit) * .75;
      vec2 h = (v - vec2(-.36, -.42)) * mat2(.8, -.6, .6, .8);
      f += smoothstep(.24, .1, length(h * vec2(1., 2.1))) * .9;
      over(c, min(f, 1.), smoothstep(.8, -.8, d));
    }
  }
  o = c;
}`;

type Stop = { x: number; y: number; r: number; k: number; el: HTMLElement };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function DropLayer() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const main = cv?.closest<HTMLElement>('.flow');
    const closer = main?.querySelector<HTMLElement>('.closer');
    if (!cv || !main || !closer || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const P = createProgram(cv, FRAG);
    if (!P) return;
    const { gl, u } = P;
    const film = filmTexture(gl);
    const src = filmSources();
    document.documentElement.classList.add('has-drop');

    let W = 1, H = 1, stops: Stop[] = [], pool = { top: 0, bottom: 0 };
    const measure = () => {
      W = innerWidth;
      H = cv.offsetHeight || innerHeight;
      const small = W < 900;
      const k = Math.min(1, 1500 / W) * (small ? Math.min(2, devicePixelRatio) * 0.75 : 1);
      if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) {
        cv.width = Math.round(W * k);
        cv.height = Math.round(H * k);
        gl.viewport(0, 0, cv.width, cv.height);
      }
      gl.uniform2f(u('uSize'), W, H);
      const sy = scrollY;
      let prev = -Infinity;
      stops = [...main.querySelectorAll<HTMLElement>('[data-drop]')].map((el) => {
        const d = el.dataset, b = el.getBoundingClientRect();
        const [fx, fy] = ((small && d.dropM) || d.drop!).split(' ').map(Number);
        const y = b.top + sy + b.height * fy;
        const at = small ? 0.5 : Number(d.dropAt || 0.5);
        const key = Math.max(prev + 60, y - H * at);
        prev = key;
        return { x: b.left + b.width * fx, y, r: Number(d.dropR || 40) * (small ? 0.72 : 1), k: key, el };
      });
      const c = closer.getBoundingClientRect();
      if (!c.height) { stops = []; return; } // not laid out yet; the observer calls again
      pool = { top: c.top + sy, bottom: c.bottom + sy };
    };

    const at = (s: number) => {
      const n = stops.length - 1;
      if (s <= stops[0].k) return { ...stops[0], i: 0 };
      if (s >= stops[n].k) return { ...stops[n], i: n };
      let i = 0;
      while (s > stops[i + 1].k) i++;
      const a = stops[i], b = stops[i + 1], t = (s - a.k) / (b.k - a.k), e = t * t * (3 - 2 * t);
      return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * t, r: a.r + (b.r - a.r) * e, i };
    };

    const blobs = new Float32Array(N * 3);
    const trail = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
    const poke = { x: -999, y: -999, dx: 0, dy: 0 };
    const onMove = (e: PointerEvent) => { poke.x = e.clientX; poke.y = e.clientY; };
    let time = 0, amp = 0, wasIn = false, started = false, blank = false;

    const tick = (_t: number, dt: number) => {
      if (!stops.length) return;
      const step = Math.min(dt, 64) / 1000;
      time += step;
      const s = scrollY, p = dive.active ? dive.p : 1;

      // Wash: up while the film shrinks, down as it settles.
      const up = smooth(0.12, 0.52, p), down = smooth(0.5, 0.92, p);
      const wash = up * (1 - down);

      // Pool: fills as the last section comes in, up to just under its top edge.
      const fill = smooth(pool.top - H * 0.55, Math.max(pool.top - H * 0.05, pool.top - H * 0.55 + 1), s);
      const level = pool.bottom - (pool.bottom - pool.top - 24) * fill - s;

      const g = at(s);
      const lastStop = stops[stops.length - 1];
      const sink = smooth(lastStop.k - 90, lastStop.k, s);
      const born = smooth(0.86, 1, p);
      let y = g.y - s;
      if (sink > 0) y = y + (Math.max(level, y) - y) * sink;
      const r = g.r * born * (1 - sink);
      const isIn = sink > 0.75;
      if (isIn !== wasIn && started) amp = 1;
      wasIn = isIn;
      amp *= Math.exp(-step * 1.5);

      // A nudge from the pointer; the drop leans away and comes back.
      const dx = g.x - poke.x, dy = y - poke.y, dist = Math.hypot(dx, dy) || 1;
      const push = clamp(1 - dist / (r * 2.6 + 1)) * r * 0.7;
      const ease = 1 - Math.exp(-step * 9);
      poke.dx += ((dx / dist) * push - poke.dx) * ease;
      poke.dy += ((dy / dist) * push - poke.dy) * ease;

      const hx = g.x + poke.dx, hy = y + poke.dy + s;
      trail.forEach((t, i) => {
        const f = !started ? 1 : 1 - Math.exp(-step * (26 / (1 + i * 1.35)));
        t.x += (hx - t.x) * f;
        t.y += (hy - t.y) * f;
        const size = i === 0 ? 1 + 0.03 * Math.sin(time * 2.1) : [0, 0.72, 0.5, 0.34, 0.2][i];
        blobs.set([t.x, t.y - s, r * size], i * 3);
      });
      started = true;

      stops.forEach((st, i) => { if (st.el.classList.contains('steps__n')) st.el.classList.toggle('is-filled', s > st.k - 20 || g.i > i); });

      const idle = wash <= 0.001 && r < 0.5 && level > H + 40;
      if (idle) { if (!blank) { gl.clear(gl.COLOR_BUFFER_BIT); blank = true; } return; }
      blank = false;

      gl.uniform1f(u('uTime'), time);
      gl.uniform1f(u('uWash'), wash);
      gl.uniform1f(u('uDrain'), p > 0.51 ? 1 : 0);
      gl.uniform1f(u('uPool'), level);
      gl.uniform1f(u('uAmp'), amp);
      gl.uniform1f(u('uSplashX'), lastStop.x);
      gl.uniform3fv(u('uBlob'), blobs);
      gl.uniform1f(u('uFilmOn'), film.update(src.video, src.still) ? 1 : 0);
      gl.uniform1f(u('uTall'), film.aspect < 1 ? 1 : 0);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // Most of the page only has the drop on it: shade just the pixels around it.
      if (wash <= 0.001 && level > H + 40) {
        const kx = cv.width / W, m = g.r * 2.2 + 20;
        const xs = trail.map((t) => t.x), ys = trail.map((t) => t.y - s);
        const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(Math.floor(x0 * kx), Math.floor((H - y1) * kx), Math.ceil((x1 - x0) * kx), Math.ceil((y1 - y0) * kx));
      }
      P.draw();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    addEventListener('resize', measure);
    addEventListener('pointermove', onMove, { passive: true });
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      removeEventListener('resize', measure);
      removeEventListener('pointermove', onMove);
      document.documentElement.classList.remove('has-drop');
      P.destroy();
    };
  }, []);

  return <canvas ref={canvas} className="drop-layer" aria-hidden="true" />;
}
