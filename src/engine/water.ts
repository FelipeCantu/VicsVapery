// Shared by the three water layers (film ripples, opening, travelling drop): a tiny full-screen
// WebGL2 helper, the common GLSL, and the film's travel state.

/** One travel, read by several layers: 0 = film fills the hero, 1 = film sits in the "regular visit" frame. */
export const dive = { p: 0, active: false };

export const FILM_READY = 'sg:film';
export const SPLASH = 'sg:splash';
export const INTRO = 'sg:intro';
export const OPENING_DONE = 'sg:opened';
export const OPENING_CLASS = 'is-opening';

const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

/** Moving net of light on a pool floor, plus the noise it is built from. */
export const GLSL_WATER = `
vec2 hash2(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  float a = hash2(i).x, b = hash2(i + vec2(1,0)).x, c = hash2(i + vec2(0,1)).x, d = hash2(i + vec2(1,1)).x;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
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
  return 1. - smoothstep(0., .16, sqrt(f2) - sqrt(f1));
}
float caustics(vec2 p, float t){
  vec2 w = vec2(noise(p * .8 + t * .09), noise(p * .8 + 7.1 - t * .08)) - .5;
  p += w * 1.1;
  float a = net(p, t * .8), b = net(p * 1.31 + vec2(3.7, 1.9), t * 1.05);
  return a * .5 + b * .28 + a * b * .9;
}`;

export type Program = {
  gl: WebGL2RenderingContext;
  u: (name: string) => WebGLUniformLocation | null;
  draw: () => void;
  destroy: () => void;
};

/** Compiles a full-screen fragment shader on `canvas`. Null when WebGL2 is missing or the shader fails. */
export function createProgram(canvas: HTMLCanvasElement, frag: string): Program | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    gl,
    u: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(prog, name));
      return cache.get(name)!;
    },
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** One texture fed from the film. Uploads only when the picture has changed; false until there is one. */
export function filmTexture(gl: WebGL2RenderingContext) {
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  let last: unknown = null, lastTime = -1;
  const out = { ready: false, aspect: 16 / 9 };
  return Object.assign(out, {
    update(video: HTMLVideoElement | null, still: HTMLImageElement | null) {
      const src = video && video.readyState >= 2 ? video : still?.complete && still.naturalWidth ? still : null;
      if (!src) return out.ready;
      const time = src === video ? video.currentTime : 0;
      if (src === last && time === lastTime) return out.ready;
      last = src;
      lastTime = time;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      out.aspect = src === video ? video.videoWidth / video.videoHeight : still!.naturalWidth / still!.naturalHeight;
      out.ready = true;
      return true;
    },
  });
}

export const filmSources = () => ({
  video: document.querySelector<HTMLVideoElement>('.film__video'),
  still: document.querySelector<HTMLImageElement>('.film__still'),
});
