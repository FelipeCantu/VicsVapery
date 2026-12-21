'use client';
// The signature: the shop wrapped in vapor. Soft plumes of smoke curl upward over a dark, warm-lit
// vapor photograph and the product lineup, lit by cold moonlight from above. The pointer (or a finger) pushes the
// smoke aside to show what is behind it; the cleared pocket swirls at its rim and slowly fills back in.
//
// One driver: a small "density" canvas (white = smoke, black = cleared) that the shader reads every
// frame on the GSAP ticker. Its gradient also bends the smoke's flow, so plumes curl around every
// pocket you open (eddies). The canvas is transparent and rendered at reduced resolution over a real
// <img> (the LCP element), because smoke is soft and does not need full resolution.
// No WebGL2 or reduced motion: a static, pre-rendered vapor layer (screen-blended) over the photo.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uMask;
uniform vec2 uRes; uniform float uTime; uniform vec2 uLight; uniform vec2 uTexel; uniform float uDensity;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8, .6, -.6, .8);
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = r * p * 2.03 + 17.1; a *= .5; } return v; }
void main(){
  vec2 uv = vec2(vUv.x, 1. - vUv.y);
  float ra = uRes.x / uRes.y, t = uTime;
  vec2 q = uv * vec2(ra, 1.) * 1.7;

  // The density field: 1 = smoke, 0 = pushed aside. Its gradient, turned 90 degrees, is a curl
  // that swirls the plumes around each pocket.
  float m = texture(uMask, uv).r;
  vec2 e = vec2(uTexel.x * 2., 0.), f = vec2(0., uTexel.y * 2.);
  vec2 g = vec2(texture(uMask, uv + e).r - texture(uMask, uv - e).r, texture(uMask, uv + f).r - texture(uMask, uv - f).r);
  vec2 curl = vec2(g.y, -g.x) * 3.5;

  // Plumes rise: the field scrolls down under a fixed view, so features drift up.
  vec2 p = q + vec2(sin(t * .05) * .3, t * .085) + curl;
  vec2 w1 = vec2(fbm(p * .8 + vec2(0., t * .03)), fbm(p * .8 + vec2(5.2, 1.3) - t * .025));
  vec2 w2 = vec2(fbm(p + 2.2 * w1 + vec2(1.7, 9.2) + t * .04), fbm(p + 2.2 * w1 + vec2(8.3, 2.8) - t * .035));
  vec2 sp = p + 1.7 * w2;
  float d = smoothstep(.2, .72, fbm(sp));
  // self shadow: sample a little toward the light; thinner there means this side is lit
  vec2 ld = normalize(vec2(uLight.x - uv.x, uv.y - uLight.y) + 1e-4);
  float d2 = smoothstep(.2, .72, fbm(sp + ld * .09));
  float lit = clamp(.55 + (d - d2) * 2.6, 0., 1.);

  d *= mix(.62, 1.1, smoothstep(0., 1., uv.y));           // thinner near the top
  // the pocket's edge refills in billows, not as a flat fade
  float mm = smoothstep(.12, .88, m + (fbm(p * 2.4 - t * .12) - .5) * .5);
  // a thin haze everywhere, so every pocket you open reads
  float a = clamp(max(d, .3 * uDensity) * mm, 0., 1.) * .94 * uDensity;

  float glow = smoothstep(1.25, 0., length((uv - uLight) * vec2(ra, 1.)));
  vec3 cool = vec3(.60, .64, .72), amber = vec3(.74, .80, 1.0); // moonlight: silver smoke, a cold blue-white glow
  vec3 col = mix(cool * .45, cool * 1.05, lit) + amber * glow * (.18 + .55 * lit);
  // a brighter rim where smoke curls back over a pocket
  col += .12 * smoothstep(.2, .5, m) * smoothstep(.85, .5, m);
  o = vec4(col * a, a);
}`;

type Props = {
  /** Photo behind the smoke (public path, 2048 wide) and its 960 wide variant. */
  src: string;
  srcSmall: string;
  alt: string;
  width: number;
  height: number;
  /** Where the image stays anchored when cropped (0..1). */
  focus?: [number, number];
  /** Where the moonlight sits (0..1, from top left). */
  light?: [number, number];
  /** Overall smoke opacity, 0..1 (1 = thick enough to hide the photo). */
  density?: number;
  /** Where the entry stir circles (0..1), desktop and phone. */
  stir?: { desktop: [number, number]; phone: [number, number] };
  className?: string;
  /** Layers drawn over the smoke, e.g. the product lineup standing in it. */
  children?: React.ReactNode;
};

export function VaporSmoke({ src, srcSmall, alt, width, height, focus = [0.5, 0.5], light = [0.72, 0.95], stir, density = 1, className, children }: Props) {
  const [lx, ly] = light;
  const [sdx, sdy] = stir?.desktop ?? [0.7, 0.36];
  const [spx, spy] = stir?.phone ?? [0.52, 0.3];
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return;

    const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
    // Density canvas: tiny, upsampled by the GPU, which also softens every edge.
    const mask = document.createElement('canvas');
    const mctx = mask.getContext('2d')!;
    const MW = 160;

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
    const uRes = u('uRes'), uTime = u('uTime'), uTexel = u('uTexel');
    gl.uniform1i(u('uMask'), 0);
    gl.uniform2f(u('uLight'), lx, ly);
    gl.uniform1f(u('uDensity'), density);
    gl.clearColor(0, 0, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let visible = true, dead = false, time = 0, refill = 0, dirty = true, shown = false;

    const resize = () => {
      const r = el.getBoundingClientRect();
      // Smoke is soft: render at half the CSS size (a little more on small screens), never above 1x DPR.
      const scale = Math.min(1, devicePixelRatio || 1) * (r.width < 768 ? 0.6 : 0.5);
      const w = Math.max(1, Math.round(r.width * scale)), h = Math.max(1, Math.round(r.height * scale));
      cv.width = w; cv.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      const mh = Math.max(1, Math.round(MW * (r.height / Math.max(1, r.width))));
      const prev = mask.width ? mctx.getImageData(0, 0, mask.width, mask.height) : null;
      mask.width = MW; mask.height = mh;
      mctx.fillStyle = '#fff';
      mctx.fillRect(0, 0, MW, mh);
      if (prev) {
        const tmp = document.createElement('canvas');
        tmp.width = prev.width; tmp.height = prev.height;
        tmp.getContext('2d')!.putImageData(prev, 0, 0);
        mctx.drawImage(tmp, 0, 0, MW, mh);
      }
      gl.uniform2f(uTexel, 1 / MW, 1 / mh);
      dirty = true;
    };

    // Push: soft dabs along the path, plus a dab nudged along the motion so the pocket trails.
    let last: { x: number; y: number; t: number } | null = null;
    const dab = (x: number, y: number, r: number, a: number) => {
      const g = mctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(0.5, `rgba(0,0,0,${a * 0.6})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, r, 0, Math.PI * 2);
      mctx.fill();
    };
    const push = (x: number, y: number, size = 1, strength = 0.42) => {
      const mx = x * mask.width, my = y * mask.height;
      const r = mask.width * (touch ? 0.075 : 0.055) * size;
      const now = performance.now();
      if (last && now - last.t < 120) {
        const dx = mx - last.x, dy = my - last.y;
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * 0.35)));
        for (let i = 1; i <= steps; i++) dab(last.x + (dx * i) / steps, last.y + (dy * i) / steps, r, strength);
        dab(mx + dx * 0.6, my + dy * 0.6, r * 0.7, strength * 0.5);
      } else {
        dab(mx, my, r, strength);
      }
      last = { x: mx, y: my, t: now };
      dirty = true;
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) { last = null; return; }
      push(x, y);
    };
    const onLeave = () => { last = null; };

    const tick = (_t: number, dt: number) => {
      if (dead || !visible) return;
      const s = Math.min(dt, 64) / 1000;
      time += s;
      refill += s;
      // The smoke drifts back in: a faint white wash every 100 ms.
      if (refill > 0.1) {
        refill = 0;
        mctx.fillStyle = 'rgba(255,255,255,0.02)';
        mctx.fillRect(0, 0, mask.width, mask.height);
        dirty = true;
      }
      if (dirty) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
        dirty = false;
      }
      gl.uniform1f(uTime, time);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; el.classList.add('is-gl'); }
    };

    // The intro: a hand stirs through the smoke in a loose curl, so the reveal reads without input.
    let introTl: gsap.core.Timeline | null = null;
    const playIntro = () => {
      if (introTl) return;
      const small = innerWidth < 768;
      const cx = small ? spx : sdx, cy = small ? spy : sdy, rx = small ? 0.34 : 0.2, ry = small ? 0.12 : 0.2;
      const p = { k: 0 };
      introTl = gsap.timeline({ delay: 0.3 });
      introTl.to(p, {
        k: 1, duration: 2.1, ease: 'power2.inOut',
        onStart: () => { last = null; },
        onUpdate: () => {
          // one and a quarter turns of a widening spiral
          const a = -Math.PI * 0.9 + p.k * Math.PI * 2.5, s = 0.45 + 0.55 * p.k;
          push(cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s, 1.25, 0.5);
        },
      });
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '80px' });
    io.observe(el);
    gsap.ticker.add(tick);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    const onIntro = () => playIntro();
    if (document.documentElement.classList.contains('intro-played')) playIntro();
    addEventListener('vv:intro', onIntro);

    return () => {
      dead = true;
      gsap.ticker.remove(tick);
      introTl?.kill();
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onMove);
      el.removeEventListener('pointerleave', onLeave);
      removeEventListener('vv:intro', onIntro);
      el.classList.remove('is-gl');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [lx, ly, sdx, sdy, spx, spy, density]);

  return (
    <div ref={root} className={`vapor ${className || ''}`}>
      {/* The photo stays a real <img>: it is the LCP element and what crawlers and no-GL visitors see. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="vapor__img"
        src={src}
        srcSet={`${srcSmall} 960w, ${src} 2048w`}
        sizes="100vw"
        width={width}
        height={height}
        alt={alt}
        fetchPriority="high"
        decoding="async"
        style={{ objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }}
      />
      <div className="vapor__haze" aria-hidden="true" />
      <canvas ref={canvas} className="vapor__gl" aria-hidden="true" />
      {children}
    </div>
  );
}
