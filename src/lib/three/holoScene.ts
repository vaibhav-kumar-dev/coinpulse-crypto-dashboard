import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  PointLight,
  Points,
  QuadraticBezierCurve3,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  TubeGeometry,
  Vector3,
  type Blending,
} from 'three';
import { createRenderer, liteMode, startLoop, studioEnvironment } from './common';
import { createCoin, fontsReady, type Coin3D } from './coin';
import { drawGlow, type CoinArt } from './coinFace';

/**
 * CoinPulse hero scene: a holographic globe made of points, glowing "transaction" arcs
 * flying between nodes, and metal coins orbiting it. Everything is built in code.
 */

const R = 1.6;

const THEMES = {
  dark: {
    land: '#c8ff3d',
    sea: '#2de2e6',
    arcs: ['#c8ff3d', '#2de2e6'],
    hud: '#c8ff3d',
    hudOpacity: 0.2,
    glow: '#2de2e6',
    glowOpacity: 0.55,
    pointOpacity: 1,
    blending: AdditiveBlending as Blending,
    env: 0.55,
    lightA: '#c8ff3d',
    lightB: '#2de2e6',
  },
  light: {
    land: '#3d6a00',
    sea: '#07788b',
    arcs: ['#07788b', '#4f8a00'],
    hud: '#12140f',
    hudOpacity: 0.16,
    glow: '#b9f227',
    glowOpacity: 0.32,
    pointOpacity: 0.9,
    blending: NormalBlending as Blending,
    env: 1,
    lightA: '#b9f227',
    lightB: '#4fd6e0',
  },
};

const POINT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aLand;
  attribute float aPhase;
  varying float vAlpha;
  varying float vLand;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    float facing = smoothstep(-0.3, 0.5, n.z);
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.7 + aPhase * 6.2831);
    vAlpha = mix(0.1, 1.0, facing) * mix(0.42, 1.0, aLand) * twinkle;
    vLand = aLand;
    gl_PointSize = uSize * mix(0.7, 1.3, aLand) * uPixelRatio * (10.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const POINT_FRAG = /* glsl */ `
  uniform vec3 uLand;
  uniform vec3 uSea;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vLand;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, d);
    gl_FragColor = vec4(mix(uSea, uLand, vLand), a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

const ARC_VERT = /* glsl */ `
  varying float vX;
  void main() {
    vX = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAG = /* glsl */ `
  uniform float uHead;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vX;
  void main() {
    float tail = 0.42;
    float trail = smoothstep(uHead - tail, uHead, vX) * step(vX, uHead);
    float hot = smoothstep(uHead - 0.05, uHead, vX) * step(vX, uHead);
    float a = 0.07 + trail * 0.9 + hot;
    gl_FragColor = vec4(uColor * (1.0 + hot * 0.8), clamp(a, 0.0, 1.0) * uOpacity);
    #include <colorspace_fragment>
  }
`;

/** Cheap 3D noise from layered sines, used to scatter "continents" over the globe. */
function landAt(p: Vector3): boolean {
  const n =
    Math.sin(p.x * 3.1 + 1.3) * Math.sin(p.y * 2.6 + 0.4) * Math.sin(p.z * 3.4 + 2.1) +
    0.55 * Math.sin(p.x * 6.3 + p.z * 4.9 + 0.7) * Math.sin(p.y * 5.1 - 1.2) +
    0.25 * Math.sin(p.z * 9.7 + p.y * 7.3);
  return n > 0.08;
}

interface Arc {
  mesh: Mesh<TubeGeometry, ShaderMaterial>;
  head: number;
  speed: number;
  wait: number;
  end: Vector3;
  pinged: boolean;
}

interface Ping {
  mesh: Mesh<RingGeometry, MeshBasicMaterial>;
  born: number;
}

interface Orbit {
  coin: Coin3D;
  radius: number;
  tilt: Euler;
  speed: number;
  phase: number;
  rock: number;
}

export interface HoloOptions {
  canvas: HTMLCanvasElement;
  dark: boolean;
  reducedMotion: boolean;
  coins: CoinArt[];
  /** Called once, after the first frame has been drawn. */
  onReady?: () => void;
}

export interface HoloScene {
  pulse: (index: number, up: boolean) => void;
  setTheme: (dark: boolean) => void;
  dispose: () => void;
}

export async function createHoloScene(opts: HoloOptions): Promise<HoloScene> {
  await fontsReady();
  const { canvas } = opts;
  const phone = window.matchMedia('(max-width: 767px)').matches;
  const lowSpec = phone || liteMode();
  const renderer = createRenderer(canvas);
  const scene = new Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env;

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  const ambient = new AmbientLight(0xffffff, 0.35);
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 6);
  const lightA = new PointLight(0xc8ff3d, 18, 14);
  lightA.position.set(-3.5, 2.2, 3);
  const lightB = new PointLight(0x2de2e6, 16, 14);
  lightB.position.set(3.5, -1.8, 2.5);
  scene.add(ambient, key, lightA, lightB);

  const root = new Group();
  const globe = new Group();
  globe.rotation.z = 0.32;
  root.add(globe);
  scene.add(root);

  const disposables: { dispose: () => void }[] = [env];

  // ── Point globe ───────────────────────────────────────────
  const count = lowSpec ? 1600 : 2600;
  const pos = new Float32Array(count * 3);
  const land = new Float32Array(count);
  const phase = new Float32Array(count);
  const landNodes: Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const p = new Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
    const isLand = landAt(p);
    p.multiplyScalar(R);
    pos.set([p.x, p.y, p.z], i * 3);
    land[i] = isLand ? 1 : 0;
    phase[i] = Math.random();
    if (isLand && i % 3 === 0) landNodes.push(p);
  }
  const pointGeo = new BufferGeometry();
  pointGeo.setAttribute('position', new BufferAttribute(pos, 3));
  pointGeo.setAttribute('aLand', new BufferAttribute(land, 1));
  pointGeo.setAttribute('aPhase', new BufferAttribute(phase, 1));
  const pointMat = new ShaderMaterial({
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: phone ? 4.2 : 4.6 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uLand: { value: new Color() },
      uSea: { value: new Color() },
      uOpacity: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
  });
  globe.add(new Points(pointGeo, pointMat));
  disposables.push(pointGeo, pointMat);

  // ── HUD rings and the limb glow ───────────────────────────
  const hudMat = new LineBasicMaterial({ transparent: true, depthWrite: false });
  const ringGeo = (radius: number, seg = 128) => {
    const pts: number[] = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      pts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pts, 3));
    disposables.push(g);
    return g;
  };
  const equator = new LineLoop(ringGeo(R * 1.04), hudMat);
  const meridian = new LineLoop(ringGeo(R * 1.04), hudMat);
  meridian.rotation.x = Math.PI / 2;
  globe.add(equator, meridian);
  disposables.push(hudMat);

  const glowTex = new CanvasTexture(drawGlow(0.0, 0.62));
  const glowMat = new SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false });
  const glow = new Sprite(glowMat);
  glow.scale.setScalar((R / 0.62) * 2 * 1.02);
  glow.renderOrder = -2;
  root.add(glow);
  disposables.push(glowTex, glowMat);

  // ── Transaction arcs ──────────────────────────────────────
  const arcs: Arc[] = [];
  const pings: Ping[] = [];
  const pingGeo = new RingGeometry(0.06, 0.08, 32);
  disposables.push(pingGeo);
  const randomNode = () => landNodes[Math.floor(Math.random() * landNodes.length)] ?? new Vector3(0, R, 0);

  function arcGeometry(): { geo: TubeGeometry; end: Vector3 } {
    let a = randomNode();
    let b = randomNode();
    for (let tries = 0; tries < 12; tries++) {
      const ang = a.angleTo(b);
      if (ang > 0.6 && ang < 2.3) break;
      a = randomNode();
      b = randomNode();
    }
    const dist = a.angleTo(b);
    const mid = a.clone().add(b).normalize().multiplyScalar(R * (1.25 + dist * 0.3));
    const curve = new QuadraticBezierCurve3(a.clone().multiplyScalar(1.01), mid, b.clone().multiplyScalar(1.01));
    return { geo: new TubeGeometry(curve, 48, phone ? 0.011 : 0.009, 5, false), end: b.clone().multiplyScalar(1.01) };
  }

  const arcCount = lowSpec ? 9 : 12;
  for (let i = 0; i < arcCount; i++) {
    const { geo, end } = arcGeometry();
    const mat = new ShaderMaterial({
      vertexShader: ARC_VERT,
      fragmentShader: ARC_FRAG,
      uniforms: { uHead: { value: 0 }, uColor: { value: new Color() }, uOpacity: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    const mesh = new Mesh(geo, mat);
    globe.add(mesh);
    // Start mid-flight so the very first frame already shows traffic.
    arcs.push({ mesh, head: 0.25 + Math.random() * 0.9, speed: 0.35 + Math.random() * 0.3, wait: 0, end, pinged: false });
  }

  function spawnPing(at: Vector3, color: Color, t: number) {
    const mat = new MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: DoubleSide, blending: theme.blending });
    const mesh = new Mesh(pingGeo, mat);
    mesh.position.copy(at);
    mesh.lookAt(at.clone().multiplyScalar(2));
    globe.add(mesh);
    pings.push({ mesh, born: t });
  }

  // ── Orbiting coins ────────────────────────────────────────
  const orbitDefs = [
    { radius: 2.45, tilt: new Euler(0.42, 0, 0.18), speed: 0.22, phase: 0.4, rock: 0 },
    { radius: 2.75, tilt: new Euler(-0.3, 0, -0.26), speed: 0.17, phase: 2.2, rock: 1.3 },
    { radius: 2.3, tilt: new Euler(0.18, 0, -0.5), speed: 0.26, phase: 3.9, rock: 2.6 },
    { radius: 2.9, tilt: new Euler(-0.12, 0, 0.42), speed: 0.14, phase: 5.3, rock: 3.7 },
  ];
  const orbitGroup = new Group();
  root.add(orbitGroup);
  const orbitMat = new LineDashedMaterial({ dashSize: 0.06, gapSize: 0.07, transparent: true, depthWrite: false });
  disposables.push(orbitMat);
  const orbits: Orbit[] = opts.coins.slice(0, orbitDefs.length).map((art, i) => {
    const def = orbitDefs[i];
    const coin = createCoin(art, phone ? 0.4 : 0.36, phone ? 0.08 : 0.07, opts.dark);
    orbitGroup.add(coin.group);
    const path = new LineLoop(ringGeo(def.radius, 160), orbitMat);
    path.computeLineDistances();
    path.rotation.copy(def.tilt);
    orbitGroup.add(path);
    disposables.push(coin);
    return { coin, ...def };
  });

  // ── Theme ─────────────────────────────────────────────────
  let theme = THEMES.dark;
  const arcColors = [new Color(), new Color()];
  function setTheme(dark: boolean) {
    theme = dark ? THEMES.dark : THEMES.light;
    const u = pointMat.uniforms;
    (u.uLand.value as Color).set(theme.land);
    (u.uSea.value as Color).set(theme.sea);
    u.uOpacity.value = theme.pointOpacity;
    pointMat.blending = theme.blending;
    pointMat.needsUpdate = true;
    arcColors[0].set(theme.arcs[0]);
    arcColors[1].set(theme.arcs[1]);
    arcs.forEach((a, i) => {
      (a.mesh.material.uniforms.uColor.value as Color).copy(arcColors[i % 2]);
      a.mesh.material.blending = theme.blending;
      a.mesh.material.needsUpdate = true;
    });
    hudMat.color.set(theme.hud);
    hudMat.opacity = theme.hudOpacity;
    orbitMat.color.set(theme.hud);
    orbitMat.opacity = theme.hudOpacity * 1.3;
    glowMat.color.set(theme.glow);
    glowMat.opacity = theme.glowOpacity;
    glowMat.blending = theme.blending;
    glowMat.needsUpdate = true;
    lightA.color.set(theme.lightA);
    lightB.color.set(theme.lightB);
    scene.environmentIntensity = theme.env;
    orbits.forEach((o) => o.coin.setTheme(dark));
  }
  setTheme(opts.dark);

  // ── Size and pointer parallax ─────────────────────────────
  const fit = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan(((camera.fov / 2) * Math.PI) / 180);
    const needV = 2.25 / half;
    const needH = 3.35 / (half * camera.aspect);
    camera.position.z = Math.max(needV, needH) * 1.04;
    camera.updateProjectionMatrix();
  };
  fit();
  const ro = new ResizeObserver(() => {
    fit();
    loop.redraw();
  });
  ro.observe(canvas);

  const target = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (!opts.reducedMotion) window.addEventListener('pointermove', onPointer, { passive: true });

  // ── Frame ─────────────────────────────────────────────────
  let ready = false;
  const tmp = new Vector3();
  const frame = (t: number, dt: number) => {
    const now = performance.now();
    pointMat.uniforms.uTime.value = t;
    globe.rotation.y = t * 0.09;
    root.rotation.x += (target.y * 0.16 - root.rotation.x) * Math.min(1, dt * 3);
    root.rotation.y += (target.x * 0.3 - root.rotation.y) * Math.min(1, dt * 3);

    for (const a of arcs) {
      if (a.wait > 0) {
        a.wait -= dt;
        if (a.wait <= 0) {
          a.mesh.geometry.dispose();
          const next = arcGeometry();
          a.mesh.geometry = next.geo;
          a.end = next.end;
          a.head = 0;
          a.pinged = false;
        }
        continue;
      }
      a.head += dt * a.speed;
      if (!a.pinged && a.head >= 1) {
        a.pinged = true;
        if (dt > 0) spawnPing(a.end, a.mesh.material.uniforms.uColor.value as Color, t);
      }
      if (a.head > 1.45) a.wait = 0.2 + Math.random() * 1.4;
      a.mesh.material.uniforms.uHead.value = a.head;
    }

    for (let i = pings.length - 1; i >= 0; i--) {
      const p = pings[i];
      const k = (t - p.born) / 1.1;
      if (k >= 1) {
        globe.remove(p.mesh);
        p.mesh.material.dispose();
        pings.splice(i, 1);
        continue;
      }
      p.mesh.scale.setScalar(1 + k * 3.5);
      p.mesh.material.opacity = 1 - k;
    }

    for (const o of orbits) {
      const ang = o.phase + t * o.speed;
      tmp.set(Math.cos(ang) * o.radius, 0, Math.sin(ang) * o.radius).applyEuler(o.tilt);
      o.coin.group.position.copy(tmp);
      o.coin.group.rotation.set(0.12 + Math.sin(t * 0.5 + o.rock) * 0.1, Math.sin(t * 0.55 + o.rock) * 1.05, Math.sin(t * 0.4 + o.rock) * 0.12);
      o.coin.update(now);
    }

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      opts.onReady?.();
    }
  };

  const loop = startLoop({ canvas, renderer, frame, stillAt: opts.reducedMotion ? 7.5 : undefined });

  return {
    pulse(index, up) {
      // A still frame has no time to fade a pulse out, so reduced motion skips it.
      if (!opts.reducedMotion) orbits[index]?.coin.pulse(up);
    },
    setTheme(dark) {
      setTheme(dark);
      loop.redraw();
    },
    dispose() {
      loop.stop();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      arcs.forEach((a) => {
        a.mesh.geometry.dispose();
        a.mesh.material.dispose();
      });
      pings.forEach((p) => p.mesh.material.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}

export { artFor } from './coinFace';
