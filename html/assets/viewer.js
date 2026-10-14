// Vauclère, plain-HTML build: the interactive 3D flacon, in vanilla three.js.
// Mirrors src/components/scene (flacon, labels, viewer) without React.
import * as THREE from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.170.0/three.module.min.js";

const FRAGRANCES = [
  { name: "Ambre de sel", liquid: "#e2b765" },
  { name: "Vétiver noir", liquid: "#a8a457" },
  { name: "Iris de craie", liquid: "#d6c8ec" },
];
const BACKDROP = "#161618";
const CAMERA_FOV = 26;
const CAMERA_Y = 1.5;
const LOOK_AT = new THREE.Vector3(0, 0.2, 0);
const FRAME_W = 2.6;
const FRAME_H = 3.7;
const BASE_ROTATION = -Math.PI / 8;
const FACET = Math.PI / 4;

const stage = document.querySelector('[aria-roledescription="visor 3D"]');
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Octagonal prism with bevelled edges standing on y = bottom. */
function octagon(radius, height, bevel, bottom) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    if (i === 0) shape.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
    else shape.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bottom + bevel, 0);
  return g;
}

/** Faceted black stone: jitter shared corners identically, one shade per facet. */
function stoneGeometry() {
  const g = new THREE.IcosahedronGeometry(0.5, 1); // non-indexed
  const rand = seededRandom(11);
  const jitter = new Map();
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    if (!jitter.has(key)) jitter.set(key, 0.86 + rand() * 0.26);
    v.multiplyScalar(jitter.get(key));
    pos.setXYZ(i, v.x, Math.max(v.y * 0.74, -0.2), v.z);
  }
  g.computeVertexNormals();
  const colors = new Float32Array(pos.count * 3);
  for (let f = 0; f < pos.count / 3; f++) {
    const shade = 0.05 + rand() * 0.07 + (rand() > 0.9 ? 0.08 : 0);
    const warm = rand() * 0.012;
    for (let k = 0; k < 3; k++) colors.set([shade + warm, shade, shade - warm * 0.5], f * 9 + k * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

/** Black paper label with gold foil type, as on the product shots. */
function labelTexture(name) {
  const w = 600;
  const h = 860;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#0b0b0d";
  g.fillRect(0, 0, w, h);
  const gold = (y0, y1) => {
    const grad = g.createLinearGradient(0, y0, 0, y1);
    grad.addColorStop(0, "#e2c88d");
    grad.addColorStop(0.5, "#c6a667");
    grad.addColorStop(1, "#9c7f45");
    return grad;
  };
  g.strokeStyle = gold(0, h);
  g.lineWidth = 3;
  g.strokeRect(22, 22, w - 44, h - 44);
  g.lineWidth = 1.2;
  g.strokeRect(34, 34, w - 68, h - 68);
  g.textAlign = "center";
  const text = (t, y, font, spacing, color) => {
    g.font = font;
    g.fillStyle = color;
    g.letterSpacing = `${spacing}px`;
    g.fillText(t, w / 2 + spacing / 2, y);
  };
  text("VAUCLÈRE", 190, "400 64px Marcellus, serif", 10, gold(140, 200));
  text("GRASSE", 240, '500 22px "Hanken Grotesk", sans-serif', 8, "#a8915f");
  text("EAU DE PARFUM", 420, '500 24px "Hanken Grotesk", sans-serif', 6, "#c6a667");
  let size = 66;
  g.font = `400 ${size}px Marcellus, serif`;
  while (g.measureText(name).width > w - 130 && size > 30) {
    size -= 2;
    g.font = `400 ${size}px Marcellus, serif`;
  }
  text(name, 520, `400 ${size}px Marcellus, serif`, 1, "#f7f5f0");
  g.fillStyle = "#c6a667";
  g.fillRect(w / 2 - 40, 568, 80, 2);
  text("100 ml", 760, '500 22px "Hanken Grotesk", sans-serif', 3, "#c6a667");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Soft round shadow under the flacon. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/** Black studio with soft light strips, prefiltered for reflections. */
function studioEnvironment(renderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color("#0b0b0d");
  const strip = (x, z, intensity, sx, sy, y = 1) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sy),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, y, 0);
    env.add(m);
  };
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    strip(Math.sin(a) * 5, Math.cos(a) * 5, i % 2 ? 0.7 : 2.4, 1.4, 9);
  }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.6) }));
  top.position.set(0, 6, 0);
  top.rotation.x = Math.PI / 2;
  env.add(top);
  strip(2.4, 4, 3, 1.1, 1.1, 3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.02);
  pmrem.dispose();
  return target.texture;
}

async function start() {
  if (!stage || !webglAvailable()) return;
  await Promise.all([document.fonts.load("64px Marcellus"), document.fonts.load('500 24px "Hanken Grotesk"')]).catch(() => {});

  const poster = stage.querySelector("svg");
  const holder = document.createElement("div");
  holder.style.cssText = "position:absolute;inset:0;opacity:0;transition:opacity 700ms";
  holder.setAttribute("data-testid", "flacon-viewer");
  stage.appendChild(holder);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BACKDROP);
  scene.environment = studioEnvironment(renderer);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 5, 4);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 40);

  // Flacon
  const flacon = new THREE.Group();
  scene.add(flacon);
  flacon.add(
    new THREE.Mesh(
      octagon(0.84, 1.9, 0.05, -0.95),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.03, ior: 1.5, thickness: 0.6, envMapIntensity: 1.1 }),
    ),
  );
  // Opaque perfume, so it shows through the glass's transmission pass
  const liquidMaterial = new THREE.MeshStandardMaterial({ roughness: 0.15, emissiveIntensity: 0.35 });
  flacon.add(new THREE.Mesh(octagon(0.62, 1.12, 0.025, -0.72), liquidMaterial));
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.235, 0.26, 48),
    new THREE.MeshStandardMaterial({ color: "#c6a667", metalness: 1, roughness: 0.18 }),
  );
  collar.position.y = 1.07;
  flacon.add(collar);
  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.035, 48),
    new THREE.MeshStandardMaterial({ color: "#b39253", metalness: 1, roughness: 0.26 }),
  );
  ring.position.y = 0.965;
  flacon.add(ring);
  const stone = new THREE.Mesh(
    stoneGeometry(),
    new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, flatShading: true }),
  );
  stone.position.y = 1.38;
  stone.rotation.set(0.08, 0.6, 0);
  flacon.add(stone);
  const labels = FRAGRANCES.map((f) => labelTexture(f.name));
  // Transparent so the glass's transmission pass ignores it (no ghost copies inside the glass)
  const labelMaterial = new THREE.MeshStandardMaterial({ map: labels[0], roughness: 0.55, transparent: true });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.717), labelMaterial);
  label.position.set(0, -0.02, 0.832);
  flacon.add(label);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 3),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.951;
  scene.add(shadow);

  // State
  let active = window.__vauclereActive ?? 0;
  const tint = new THREE.Color(FRAGRANCES[active].liquid);
  const target = new THREE.Color(FRAGRANCES[active].liquid);
  let rotation = 0;
  let current = BASE_ROTATION;
  let inView = false;
  let dirty = true;

  function applyFragrance(index) {
    active = index;
    target.set(FRAGRANCES[index].liquid);
    labelMaterial.map = labels[index];
    labelMaterial.needsUpdate = true;
    if (reduceMotion.matches) tint.copy(target);
    dirty = true;
  }
  applyFragrance(active);
  window.addEventListener("vauclere:fragrance", (e) => applyFragrance(e.detail));

  function resize() {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
    const distance = Math.max(FRAME_H / 2 / Math.tan(half), FRAME_W / 2 / (Math.tan(half) * camera.aspect));
    camera.position.set(0, CAMERA_Y, distance);
    camera.lookAt(LOOK_AT);
    camera.updateProjectionMatrix();
    dirty = true;
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // Drag and keyboard
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, start: rotation };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    rotation = drag.start + ((e.clientX - drag.x) / (stage.clientWidth || 1)) * Math.PI * 1.6;
    dirty = true;
  });
  const endDrag = () => {
    drag = null;
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    rotation += e.key === "ArrowRight" ? FACET : -FACET;
    dirty = true;
  });

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      dirty = true;
    },
    { rootMargin: "200px" },
  ).observe(stage);

  // Loop: always rendering while visible and animated; on demand with reduced motion
  let last = performance.now();
  let shown = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (inView) {
      const still = reduceMotion.matches;
      if (!still && !drag) rotation += dt * 0.12;
      const goal = BASE_ROTATION + rotation;
      current = still ? goal : THREE.MathUtils.damp(current, goal, 6, dt);
      if (still) tint.copy(target);
      else tint.lerp(target, 1 - Math.exp(-dt * 2.5));
      if (!still || dirty) {
        flacon.rotation.y = current;
        liquidMaterial.color.copy(tint);
        liquidMaterial.emissive.copy(tint);
        renderer.render(scene, camera);
        dirty = false;
        if (!shown) {
          shown = true;
          holder.style.opacity = "1";
          if (poster) poster.style.opacity = "0";
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

start();
