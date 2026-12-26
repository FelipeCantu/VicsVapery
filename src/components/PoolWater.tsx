'use client';
// The signature: looking down into clear water at midday. Sunlight focused by the surface throws a
// moving net of light (caustics) on the tiled pool floor. The pointer, or a finger, touches the
// surface: each touch sends out a ripple ring that bends the light net as it passes, then settles.
//
// One driver: time plus a small ring buffer of "drops" (x, y, start time, strength). The shader reads
// both every frame on the GSAP ticker; nothing else animates the water. Rendered at reduced resolution
// (light on water is soft) over a real <img> of real caustics, which is the LCP element and the still
// that reduced-motion and no-WebGL visitors see.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { INTRO } from '@/engine/water';

const MAX_DROPS = 10;

const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uRes; uniform float uTime; uniform float uScale;
uniform vec4 uDrops[${MAX_DROPS}];
uniform float uFade;

vec2 hash2(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  float a = hash2(i).x, b = hash2(i + vec2(1,0)).x, c = hash2(i + vec2(0,1)).x, d = hash2(i + vec2(1,1)).x;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
// Light net: the thin bright edges between drifting cells (F2 - F1 of an animated cell field).
float net(vec2 p, float t){
  vec2 i = floor(p), f = fract(p);
  float f1 = 8., f2 = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(float(x), float(y));
    vec2 h = hash2(i + g);
    vec2 c = g + .5 + .38 * sin(t * (.55 + .35 * h) + 6.2831 * h) - f;
    float d = dot(c, c);
    if (d < f1){ f2 = f1; f1 = d; } else if (d < f2){ f2 = d; }
  }
  float e = sqrt(f2) - sqrt(f1);
  return 1. - smoothstep(0., .1, e);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.07 + 3.1) * .3 + noise(p * 4.1 + 7.7) * .15; }
void main(){
  float ra = uRes.x / uRes.y;
  vec2 uv = vec2(vUv.x, 1. - vUv.y);
  vec2 q = uv * vec2(ra, 1.);
  float t = uTime;

  // Ripples: each drop pushes the view outward along a travelling ring that fades as it spreads.
  vec2 disp = vec2(0.);
  float ring = 0.;
  for (int k = 0; k < ${MAX_DROPS}; k++){
    vec4 d = uDrops[k];
    float age = t - d.z;
    if (d.w <= 0. || age < 0. || age > 3.2) continue;
    vec2 dv = q - vec2(d.x * ra, d.y);
    float r = length(dv);
    float front = age * .42;
    float w = sin((r - front) * 38.) * exp(-abs(r - front) * 16.) * exp(-age * 1.15) * d.w;
    disp += normalize(dv + 1e-5) * w * .028;
    ring += w;
  }

  // Domain warp: the surface is never flat, so the light net bends into irregular, wiggly cells.
  vec2 wob = vec2(fbm(q * 1.1 + t * .07), fbm(q * 1.1 + 7.1 - t * .06)) - .5;
  vec2 p = (q + disp + wob * .34) * uScale;
  vec2 w2 = vec2(fbm(p * .7 - t * .05), fbm(p * .7 + 4.3 + t * .05)) - .5;
  p += w2 * .55;

  // Two nets at slightly different depths give the doubled lines real caustics have; where they
  // cross, the light focuses into brighter knots.
  float c1 = net(p, t * .8);
  float c2 = net(p * 1.27 + vec2(3.7, 1.9) + w2 * .3, t * 1.05);
  float light = c1 * .55 + c2 * .3 + c1 * c2 * .9;

  // Pool floor: deep at the top, a touch brighter toward the shallow end, with faint tile grout.
  vec3 deep = vec3(.020, .145, .290), shallow = vec3(.045, .300, .520);
  vec3 col = mix(deep, shallow, smoothstep(-.2, 1.2, uv.y * .7 + uv.x * .4));
  vec2 tile = fract((q + disp * .6 + wob * .02) * 9.);
  float grout = (1. - smoothstep(0., .035, min(tile.x, tile.y))) * .05;
  col -= grout;
  col += vec3(.62, .9, 1.) * light * .5;
  col += vec3(.7, .95, 1.) * max(ring, 0.) * .05;
  o = vec4(col * uFade, uFade);
}`;

type Props = {
  /** Still of real caustics (desktop 1600 wide, phone 780x1200 portrait, small 900). */
  src: string;
  srcSmall: string;
  srcPhone: string;
  className?: string;
  /** Where the intro touch lands (0..1 of the box), desktop and phone. */
  touch?: { desktop: [number, number]; phone: [number, number] };
  children?: React.ReactNode;
};

export function PoolWater({ src, srcSmall, srcPhone, className, touch, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tdx, tdy] = touch?.desktop ?? [0.72, 0.45];
  const [tpx, tpy] = touch?.phone ?? [0.6, 0.7];

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return;

    const compile = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes'), uTime = u('uTime'), uScale = u('uScale'), uDrops = u('uDrops'), uFade = u('uFade');
    gl.clearColor(0, 0, 0, 0);

    const drops = new Float32Array(MAX_DROPS * 4);
    let head = 0, time = 0, visible = true, dead = false, shown = false;
    const fade = { v: 0 };

    const addDrop = (x: number, y: number, s: number) => {
      drops.set([x, y, time, s], head * 4);
      head = (head + 1) % MAX_DROPS;
    };

    const resize = () => {
      const r = el.getBoundingClientRect();
      const small = r.width < 768;
      const scale = Math.min(1, devicePixelRatio || 1) * (small ? 0.75 : 0.55);
      const w = Math.max(1, Math.round(r.width * scale)), h = Math.max(1, Math.round(r.height * scale));
      cv.width = w; cv.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      // Cell size in CSS pixels stays about the same on every screen.
      gl.uniform1f(uScale, Math.max(4.2, r.height / 105));
    };

    let last = { x: -1, y: -1, t: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      const now = performance.now();
      const moved = Math.hypot((x - last.x) * r.width, (y - last.y) * r.height);
      if (now - last.t < 90 || moved < 26) return;
      last = { x, y, t: now };
      addDrop(x, y, 0.55);
    };
    const onDown = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      addDrop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1);
    };

    const tick = (_t: number, dt: number) => {
      if (dead || !visible) return;
      time += Math.min(dt, 64) / 1000;
      gl.uniform1f(uTime, time);
      gl.uniform1f(uFade, fade.v);
      gl.uniform4fv(uDrops, drops);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; el.classList.add('is-gl'); }
    };

    // Intro: the live water fades in over the still, then one touch lands near the call button.
    let intro: gsap.core.Timeline | null = null;
    const playIntro = () => {
      if (intro) return;
      const small = innerWidth < 768;
      intro = gsap.timeline()
        .to(fade, { v: 1, duration: 1.1, ease: 'power2.out' })
        .call(() => addDrop(small ? tpx : tdx, small ? tpy : tdy, 1), [], 0.5)
        .call(() => addDrop((small ? tpx : tdx) - 0.08, (small ? tpy : tdy) + 0.06, 0.6), [], 0.85);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '60px' });
    io.observe(el);
    gsap.ticker.add(tick);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', onDown, { passive: true });
    const onIntro = () => playIntro();
    if (document.documentElement.classList.contains('intro-played')) playIntro();
    addEventListener(INTRO, onIntro);

    return () => {
      dead = true;
      gsap.ticker.remove(tick);
      intro?.kill();
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      removeEventListener(INTRO, onIntro);
      el.classList.remove('is-gl');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [tdx, tdy, tpx, tpy]);

  return (
    <div ref={root} className={`water ${className || ''}`}>
      {/* Real caustics photo: the LCP image and the designed still for reduced motion and no WebGL. */}
      <picture>
        <source media="(max-width: 767px)" srcSet={srcPhone} />
        <img className="water__img" src={src} srcSet={`${srcSmall} 900w, ${src} 1400w`} sizes="100vw" width={1600} height={1067} alt="" fetchPriority="high" decoding="async" />
      </picture>
      <canvas ref={canvas} className="water__gl" aria-hidden="true" />
      <div className="water__scrim" aria-hidden="true" />
      {children}
    </div>
  );
}
