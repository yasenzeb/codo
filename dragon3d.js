// codo — the dragon, extruded into real 3D with three.js.
// The geometry is built at runtime from the traced vector paths (dragon-path.js),
// so the same 2D mark the logo uses becomes the 3D object with no mesh download.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DRAGON } from './dragon-path.js';

const DEPTH = 9;
const BEVEL_T = 0.9;
const BEVEL_S = 0.7;
const BLUE = 0x1f3f88;

function pathToPoints(d) {
  // absolute M / C / Z only — everything dragon-path.js emits
  const toks = d.match(/[MCZ]|-?\d*\.?\d+/g) || [];
  const subs = [];
  let cur = null;
  let i = 0;
  while (i < toks.length) {
    const t = toks[i];
    if (t === 'M') {
      cur = [new THREE.Vector2(+toks[i + 1], +toks[i + 2])];
      subs.push(cur);
      i += 3;
    } else if (t === 'C') {
      const p0 = cur[cur.length - 1];
      const curve = new THREE.CubicBezierCurve(
        p0,
        new THREE.Vector2(+toks[i + 1], +toks[i + 2]),
        new THREE.Vector2(+toks[i + 3], +toks[i + 4]),
        new THREE.Vector2(+toks[i + 5], +toks[i + 6])
      );
      const pts = curve.getPoints(10);
      for (let k = 1; k < pts.length; k++) cur.push(pts[k]);
      i += 7;
    } else {
      i += 1;
    }
  }
  return subs;
}

export function buildDragonGeometry() {
  const opts = {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL_T,
    bevelSize: BEVEL_S,
    bevelSegments: 3,
    steps: 1,
    curveSegments: 1,
  };
  const body = new THREE.Shape(pathToPoints(DRAGON.body)[0]);
  const eye = pathToPoints(DRAGON.eye)[0];
  if (eye) body.holes.push(new THREE.Path(eye));
  const flame = new THREE.Shape(pathToPoints(DRAGON.flame)[0]);

  const gBody = new THREE.ExtrudeGeometry(body, opts);
  const gFlame = new THREE.ExtrudeGeometry(flame, opts);
  gBody.translate(0, 0, -(DEPTH / 2 + BEVEL_T));
  gFlame.translate(0, 0, -(DEPTH / 2 + BEVEL_T));
  return { gBody, gFlame };
}

export function createDragon(canvas, opts = {}) {
  const dark = (opts.mode || 'paper') === 'navy';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxPixelRatio || 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = dark ? 1.15 : 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(34, 1, 1, 2000);
  camera.position.set(0, 4, 252);
  camera.lookAt(0, 2, 0);

  const { gBody, gFlame } = buildDragonGeometry();
  const mat = new THREE.MeshStandardMaterial({
    color: BLUE,
    metalness: dark ? 0.6 : 0.48,
    roughness: dark ? 0.28 : 0.33,
    envMapIntensity: dark ? 1.25 : 0.95,
  });
  const group = new THREE.Group();
  const body = new THREE.Mesh(gBody, mat);
  const flame = new THREE.Mesh(gFlame, mat);
  body.castShadow = flame.castShadow = true;
  group.add(body, flame);
  group.position.y = 3;
  scene.add(group);

  const key = new THREE.DirectionalLight(0xffffff, dark ? 2.5 : 2.1);
  key.position.set(-90, 130, 120);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 40;
  key.shadow.camera.far = 520;
  key.shadow.camera.left = -110;
  key.shadow.camera.right = 110;
  key.shadow.camera.top = 110;
  key.shadow.camera.bottom = -110;
  key.shadow.bias = -0.0008;
  key.shadow.radius = 3;
  scene.add(key);

  const rim = new THREE.DirectionalLight(dark ? 0x8fb4ff : 0xbcd0ff, dark ? 3.0 : 1.4);
  rim.position.set(110, 40, -140);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xffffff, dark ? 0.5 : 0.75);
  fill.position.set(60, -80, 90);
  scene.add(fill);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.ShadowMaterial({ opacity: dark ? 0.3 : 0.15 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -56;
  ground.receiveShadow = true;
  scene.add(ground);

  const st = { x: -0.05, y: 0, tx: -0.05, ty: 0, auto: opts.autoRotate !== false, raf: 0, settle: 0 };

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.95 ? 34 / Math.max(0.66, camera.aspect) : 34;
    camera.updateProjectionMatrix();
  }

  function draw() {
    group.rotation.y = st.y;
    group.rotation.x = st.x;
    renderer.render(scene, camera);
  }

  function loop() {
    st.raf = 0;
    if (st.auto) st.ty += 0.0075;
    st.y += (st.ty - st.y) * 0.07;
    st.x += (st.tx - st.x) * 0.07;
    draw();
    const moving = Math.abs(st.ty - st.y) > 1e-4 || Math.abs(st.tx - st.x) > 1e-4;
    st.settle = moving ? 0 : st.settle + 1;
    if (moving || st.auto) st.raf = requestAnimationFrame(loop);
  }

  function kick() {
    if (!st.raf) st.raf = requestAnimationFrame(loop);
  }

  resize();
  draw();

  return {
    resize() {
      resize();
      draw();
    },
    draw,
    kick,
    setView(x, y) {
      st.auto = false;
      st.tx = x;
      st.ty = y;
      kick();
    },
    start() {
      st.auto = true;
      kick();
    },
    stop() {
      st.auto = false;
      if (st.raf) cancelAnimationFrame(st.raf);
      st.raf = 0;
    },
    spinTo(y) {
      st.ty = y;
      kick();
    },
    dispose() {
      this.stop();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
