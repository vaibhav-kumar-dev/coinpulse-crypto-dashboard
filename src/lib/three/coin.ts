import {
  AdditiveBlending,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  NormalBlending,
  RepeatWrapping,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  type BufferGeometry,
  type Texture,
} from 'three';
import { drawBump, drawFace, drawGlow, drawReeding, type CoinArt } from './coinFace';

const GAIN = { dark: new Color('#42f5a1'), light: new Color('#0b7f48') };
const LOSS = { dark: new Color('#ff4f72'), light: new Color('#cf2340') };

export interface Coin3D {
  group: Group;
  /** Flash green (up) or red (down) and bump the scale for a moment. */
  pulse: (up: boolean) => void;
  /** Advance the pulse animation. */
  update: (now: number) => void;
  setTheme: (dark: boolean) => void;
  dispose: () => void;
}

/** Wait for the display font so ticker letters on the coin face use it. */
export async function fontsReady(): Promise<void> {
  try {
    await document.fonts.load('700 100px "Space Grotesk Variable"');
  } catch {
    /* fall back to the system font */
  }
}

/** A metal coin: two embossed faces, a reeded rim, raised lips and (optionally) a pulse halo. */
export function createCoin(art: CoinArt, radius = 0.36, thickness = 0.07, dark = true, withHalo = true): Coin3D {
  const geometries: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const track = <T extends BufferGeometry>(g: T) => (geometries.push(g), g);
  const tex = (c: HTMLCanvasElement) => {
    const t = new CanvasTexture(c);
    t.anisotropy = 4;
    textures.push(t);
    return t;
  };

  const map = tex(drawFace(art));
  map.colorSpace = SRGBColorSpace;
  const bump = tex(drawBump(art));
  const reeding = tex(drawReeding());
  reeding.wrapS = reeding.wrapT = RepeatWrapping;
  reeding.repeat.set(36, 1);

  const faceMat = new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 3, metalness: 0.82, roughness: 0.3, emissive: new Color(0) });
  const rimMat = new MeshStandardMaterial({ color: new Color(art.tint).multiplyScalar(0.85), bumpMap: reeding, bumpScale: 2, metalness: 0.92, roughness: 0.26, emissive: new Color(0) });

  const group = new Group();
  const faceGeo = track(new CircleGeometry(radius * 0.97, 64));
  const front = new Mesh(faceGeo, faceMat);
  front.position.z = thickness / 2;
  const back = new Mesh(faceGeo, faceMat);
  back.position.z = -thickness / 2;
  back.rotation.y = Math.PI;
  const rim = new Mesh(track(new CylinderGeometry(radius, radius, thickness, 64, 1, true).rotateX(Math.PI / 2)), rimMat);
  const lipGeo = track(new TorusGeometry(radius * 0.975, thickness * 0.2, 8, 64));
  const lipFront = new Mesh(lipGeo, rimMat);
  lipFront.position.z = thickness / 2;
  const lipBack = new Mesh(lipGeo, rimMat);
  lipBack.position.z = -thickness / 2;
  const body = new Group();
  body.add(front, back, rim, lipFront, lipBack);

  const haloMat = new SpriteMaterial({ map: tex(drawGlow(0, 0.3)), transparent: true, depthWrite: false, opacity: 0 });
  const halo = new Sprite(haloMat);
  halo.scale.setScalar(radius * 4);
  halo.renderOrder = -1;
  halo.visible = withHalo;
  group.add(halo, body);

  let isDark = dark;
  let pulseAt = -1e9;
  let pulseColor = GAIN.dark;

  const setTheme = (d: boolean) => {
    isDark = d;
    haloMat.blending = d ? AdditiveBlending : NormalBlending;
    haloMat.needsUpdate = true;
  };
  setTheme(dark);

  return {
    group,
    pulse(up) {
      pulseAt = performance.now();
      pulseColor = (up ? GAIN : LOSS)[isDark ? 'dark' : 'light'];
      haloMat.color.copy(pulseColor);
    },
    update(now) {
      const k = Math.exp(-Math.max(0, now - pulseAt) / 520);
      faceMat.emissive.copy(pulseColor).multiplyScalar(k * 0.55);
      rimMat.emissive.copy(pulseColor).multiplyScalar(k * 0.7);
      haloMat.opacity = k * (isDark ? 0.95 : 0.55);
      halo.scale.setScalar(radius * (3.2 + (1 - k) * 2.2));
      body.scale.setScalar(1 + k * 0.14);
    },
    setTheme,
    dispose() {
      geometries.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      faceMat.dispose();
      rimMat.dispose();
      haloMat.dispose();
    },
  };
}
