import { AmbientLight, DirectionalLight, PerspectiveCamera, PointLight, Scene } from 'three';
import { createRenderer, startLoop, studioEnvironment } from './common';
import { createCoin, fontsReady } from './coin';
import type { CoinArt } from './coinFace';

export interface MiniCoinScene {
  pulse: (up: boolean) => void;
  setTheme: (dark: boolean) => void;
  dispose: () => void;
}

/** A single spinning metal coin, used in the coin detail drawer header. */
export async function createMiniCoin(canvas: HTMLCanvasElement, art: CoinArt, dark: boolean, reducedMotion: boolean, onReady?: () => void): Promise<MiniCoinScene> {
  await fontsReady();
  const renderer = createRenderer(canvas);
  const scene = new Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env;
  scene.add(new AmbientLight(0xffffff, 0.4));
  const key = new DirectionalLight(0xffffff, 1.8);
  key.position.set(2, 3, 5);
  const rimLight = new PointLight(dark ? 0xc8ff3d : 0xb9f227, 6, 8);
  rimLight.position.set(-2, 1, 2);
  scene.add(key, rimLight);

  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0, 1.75);
  // No halo here: it would be cut off by the small canvas.
  const coin = createCoin(art, 0.36, 0.07, dark, false);
  scene.add(coin.group);

  const w = canvas.clientWidth || 48;
  const h = canvas.clientHeight || 48;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  const setTheme = (d: boolean) => {
    scene.environmentIntensity = d ? 0.7 : 1;
    rimLight.color.set(d ? 0xc8ff3d : 0xb9f227);
    coin.setTheme(d);
  };
  setTheme(dark);

  let ready = false;
  const loop = startLoop({
    canvas,
    renderer,
    stillAt: reducedMotion ? 0.6 : undefined,
    frame: (t) => {
      // A half-turn flip every 3.5 s, eased so the coin rests face-on between flips.
      const cycle = t / 3.5;
      const f = cycle % 1;
      const eased = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      coin.group.rotation.set(0.18 + Math.sin(t * 1.1) * 0.08, (Math.floor(cycle) + eased) * Math.PI + Math.sin(t * 0.9) * 0.25, 0);
      coin.update(performance.now());
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onReady?.();
      }
    },
  });

  return {
    pulse: (up) => {
      if (!reducedMotion) coin.pulse(up);
    },
    setTheme: (d) => {
      setTheme(d);
      loop.redraw();
    },
    dispose: () => {
      loop.stop();
      coin.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}

export { artFor } from './coinFace';
