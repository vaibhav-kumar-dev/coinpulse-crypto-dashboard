import { ACESFilmicToneMapping, PMREMGenerator, SRGBColorSpace, WebGLRenderer, type Texture } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let lite: boolean | undefined;

/**
 * True when WebGL runs on a software rasteriser (SwiftShader, llvmpipe...) or the device is
 * low on cores: the scenes then skip MSAA, render at 1x and cap the frame rate.
 */
export function liteMode(): boolean {
  if (lite !== undefined) return lite;
  lite = (navigator.hardwareConcurrency || 4) <= 2;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const name = info && gl ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software|softpipe/i.test(name)) lite = true;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* keep the default */
  }
  return lite;
}

/** Renderer with a capped pixel ratio (1.5 desktop, 1.25 phone, 1 in lite mode) and a transparent background. */
export function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const isLite = liteMode();
  const renderer = new WebGLRenderer({ canvas, antialias: !isLite, alpha: true, powerPreference: 'high-performance' });
  const phone = window.matchMedia('(max-width: 767px)').matches;
  renderer.setPixelRatio(isLite ? 1 : Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  return renderer;
}

/** Procedural studio reflections for the metal coins (built in code, nothing downloaded). */
export function studioEnvironment(renderer: WebGLRenderer): Texture {
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const tex = pmrem.fromScene(room, 0.04, 0.1, 100, { size: liteMode() ? 64 : 128 }).texture;
  room.dispose();
  pmrem.dispose();
  return tex;
}

export interface LoopOptions {
  canvas: HTMLCanvasElement;
  renderer: WebGLRenderer;
  /** Draws one frame; `t` is seconds since start, `dt` seconds since the last frame. */
  frame: (t: number, dt: number) => void;
  /** Reduced motion: draw a single still frame at this time instead of animating. */
  stillAt?: number;
}

/**
 * Runs the render loop only while the canvas is on screen and the tab is visible
 * (capped at 30 fps in lite mode). With `stillAt` it renders one frame and stops.
 */
export function startLoop({ canvas, renderer, frame, stillAt }: LoopOptions): { redraw: () => void; stop: () => void } {
  const minFrame = liteMode() ? 1000 / 30 : 0;
  let onScreen = true;
  let last = performance.now();
  let elapsed = 0;
  let running = false;

  const tick = () => {
    const now = performance.now();
    if (now - last < minFrame) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;
    frame(elapsed, dt);
  };

  const sync = () => {
    if (stillAt !== undefined) return;
    const want = onScreen && document.visibilityState === 'visible';
    if (want === running) return;
    running = want;
    last = performance.now();
    renderer.setAnimationLoop(want ? tick : null);
  };

  const io = new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    sync();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);

  const redraw = () => frame(stillAt ?? elapsed, 0);
  if (stillAt !== undefined) redraw();
  else sync();

  return {
    redraw,
    stop: () => {
      renderer.setAnimationLoop(null);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    },
  };
}
