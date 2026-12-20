'use client';
// The signature: a shop window fogged by vapor. The pointer (or a sideways swipe on a phone)
// wipes the condensation clear and the wet street behind it comes into focus; the glass slowly
// fogs back up, leaving ghost marks like real condensation. One driver: a low-res "fog mask"
// canvas (white = fogged, black = wiped) that the shader reads every frame on the GSAP ticker.
// No WebGL2 or reduced motion → a static CSS frost with one clear pane wiped (designed, not removed).
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uImg; uniform sampler2D uMask;
uniform vec2 uRes; uniform vec2 uImgRes; uniform float uTime; uniform vec2 uFocus;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= .5; } return v; }
void main(){
  vec2 uv = vec2(vUv.x, 1. - vUv.y);
  float ra = uRes.x / uRes.y, ia = uImgRes.x / uImgRes.y;
  vec2 s = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.);
  vec2 iuv = (uv - uFocus) * s + uFocus;
  float t = uTime;
  vec2 q = uv * vec2(ra, 1.);
  float n = fbm(q * 2.1 + vec2(t * .03, -t * .05));
  vec2 warp = (vec2(fbm(q * 3. + t * .04), fbm(q * 3. + 7.3 - t * .04)) - .5) * .03;
  float m = texture(uMask, uv + warp * .25).r;
  vec3 sharp = texture(uImg, iuv).rgb;
  vec3 blur = texture(uImg, iuv + warp, 5.).rgb;
  // condensation beads, finer where the fog is thick
  vec2 g = q * 70.; vec2 id = floor(g); vec2 f = fract(g) - .5;
  vec2 c = (vec2(hash(id + 3.1), hash(id + 5.7)) - .5) * .55;
  float bead = smoothstep(.14, .02, length(f - c)) * step(.62, hash(id)) * (.4 + .6 * hash(id + 9.1));
  vec3 fogTint = vec3(.40, .45, .47);
  vec3 fog = mix(blur * 1.1, fogTint, .34 + .2 * n) + bead * .03 * m;
  float fogAmt = smoothstep(.05, .9, m);
  vec3 col = mix(sharp * 1.06, fog, fogAmt);
  // the wet ridge at the edge of a wipe
  col += smoothstep(.12, .45, m) * smoothstep(.8, .45, m) * .07;
  // a few drips run down out of cleared streaks
  float drip = smoothstep(.985, 1., noise(vec2(q.x * 60., 0.))) * smoothstep(.5, .0, m) * .05;
  col += drip;
  col *= 1. - .35 * pow(length(uv - .5) * 1.1, 2.);
  o = vec4(col, 1.);
}`;

type Props = {
  /** Image behind the glass (public path, 2048 wide) and its 960 wide variant. */
  src: string;
  srcSmall: string;
  alt: string;
  width: number;
  height: number;
  /** Where the image stays anchored when cropped (0..1). */
  focus?: [number, number];
  /** The two intro wipes, as fractions of the pane: [x0, y0, x1, y1]. */
  wipes?: [number, number, number, number][];
  className?: string;
};

export function FoggedGlass({ src, srcSmall, alt, width, height, focus = [0.5, 0.5], wipes, className }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = root.current, cv = canvas.current, image = img.current;
    if (!el || !cv || !image) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;

    const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
    // Fog mask: small 2D canvas, upsampled by the GPU (which also softens every wipe edge).
    const mask = document.createElement('canvas');
    const mctx = mask.getContext('2d', { willReadFrequently: false })!;
    const MW = 200;

    const compile = (type: number, srcCode: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, srcCode);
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
    const uRes = u('uRes'), uImgRes = u('uImgRes'), uTime = u('uTime'), uFocus = u('uFocus');
    gl.uniform1i(u('uImg'), 0);
    gl.uniform1i(u('uMask'), 1);
    gl.uniform2f(uFocus, focus[0], focus[1]);

    const texImg = gl.createTexture();
    const texMask = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texMask);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let ready = false, visible = true, dead = false, time = 0, refogClock = 0, maskDirty = true;
    let w = 0, h = 0;

    const resize = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, touch ? 1 : 1.5);
      w = Math.max(1, Math.round(r.width * dpr));
      h = Math.max(1, Math.round(r.height * dpr));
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
      mctx.lineCap = 'round';
      mctx.lineJoin = 'round';
      maskDirty = true;
    };

    const upload = () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texImg);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform2f(uImgRes, image.naturalWidth, image.naturalHeight);
      ready = true;
      el.classList.add('is-gl');
    };

    // Wipe: soft dabs along the path, like the side of a finger dragged over wet glass.
    let last: { x: number; y: number; t: number } | null = null;
    const dab = (x: number, y: number, r: number, a: number) => {
      const g = mctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(0.55, `rgba(0,0,0,${a * 0.8})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, r, 0, Math.PI * 2);
      mctx.fill();
    };
    const wipe = (x: number, y: number, size = 1, strength = 0.55) => {
      const mx = x * mask.width, my = y * mask.height;
      const r = mask.width * (touch ? 0.06 : 0.042) * size;
      const now = performance.now();
      if (last && now - last.t < 120) {
        const dx = mx - last.x, dy = my - last.y;
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * 0.3)));
        for (let i = 1; i <= steps; i++) dab(last.x + (dx * i) / steps, last.y + (dy * i) / steps, r, strength);
      } else {
        dab(mx, my, r, strength);
      }
      last = { x: mx, y: my, t: now };
      maskDirty = true;
    };

    const onMove = (e: PointerEvent) => {
      if (!ready) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) { last = null; return; }
      wipe(x, y);
    };
    const onLeave = () => { last = null; };

    const tick = (_t: number, dt: number) => {
      if (dead || !ready || !visible) return;
      const s = Math.min(dt, 64) / 1000;
      time += s;
      refogClock += s;
      // Condensation returns: a faint white wash every 120 ms (8-bit rounding leaves ghost marks).
      if (refogClock > 0.12) {
        refogClock = 0;
        mctx.fillStyle = 'rgba(255,255,255,0.014)';
        mctx.fillRect(0, 0, mask.width, mask.height);
        maskDirty = true;
      }
      if (maskDirty) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texMask);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
        maskDirty = false;
      }
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // The intro: someone wipes the glass with the side of their hand.
    let introTl: gsap.core.Timeline | null = null;
    const playIntro = () => {
      if (!ready || introTl) return;
      const strokes = wipes || (innerWidth < 768 ? [[0.12, 0.3, 0.92, 0.24], [0.2, 0.42, 0.88, 0.37]] : [[0.5, 0.3, 0.95, 0.22], [0.46, 0.46, 0.93, 0.39]]);
      introTl = gsap.timeline({ delay: 0.25 });
      strokes.forEach(([x0, y0, x1, y1], i) => {
        const p = { k: 0 };
        introTl!.to(p, {
          k: 1,
          duration: 1.1,
          ease: 'power2.inOut',
          onStart: () => { last = null; },
          onUpdate: () => {
            const k = p.k;
            // a slight arc, like a wrist
            const x = x0 + (x1 - x0) * k;
            const y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 0.04;
            wipe(x, y, 1.15, 0.7);
          },
        }, i * 0.55);
      });
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '80px' });
    io.observe(el);
    const start = () => { upload(); if (document.documentElement.classList.contains('intro-played')) playIntro(); };
    if (image.complete && image.naturalWidth) start();
    else image.addEventListener('load', start, { once: true });
    gsap.ticker.add(tick);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    const onIntro = () => playIntro();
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
      image.removeEventListener('load', start);
      el.classList.remove('is-gl');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [focus, wipes]);

  return (
    <div ref={root} className={`glass ${className || ''}`}>
      {/* A plain <img> on purpose: the WebGL texture reads this exact element, so the photo downloads once. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        className="glass__img"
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
      <div className="glass__frost" aria-hidden="true" />
      <canvas ref={canvas} className="glass__gl" aria-hidden="true" />
    </div>
  );
}
