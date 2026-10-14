"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import * as THREE from "three";
import { PhysicalCamera, WebGLPathTracer } from "three-gpu-pathtracer";
import { Flacon } from "./flacon";
import { LABEL_FONTS, useLabelTextures } from "./labels";
import { Backdrop, ChalkBlock, GiftBox, MarbleSlab, Petals, Ribbon, SaltCrystals, SchistStones, type ShotCamera } from "./props";
import { makeStudioEnvironment } from "./textures";

/**
 * Dev-only product photography, path traced (three-gpu-pathtracer): real refraction
 * through the glass and the perfume, soft window shadows, light bouncing off the
 * marble and lens depth of field. `npm run render:flacons` captures each shot.
 */

type Vec3 = [number, number, number];
type Shot = {
  size: [number, number];
  /** Orbit around the target: distance, elevation and azimuth in degrees. */
  lens: { target: Vec3; distance: number; elevation: number; azimuth: number; fov: number };
  /** Point the lens focuses on (defaults to the target). */
  focus?: Vec3;
  /** Aperture in the path tracer's units; larger means shallower depth of field. */
  bokeh?: number;
  scene: (labels: THREE.Texture[], camera: ShotCamera) => ReactNode;
};

const FLOOR = -0.95;
const LABEL_FRONT: Vec3 = [0, 0, 0.83];

function orbit({ target, distance, elevation, azimuth }: Shot["lens"]): Vec3 {
  const el = THREE.MathUtils.degToRad(elevation);
  const az = THREE.MathUtils.degToRad(azimuth);
  return [
    target[0] + distance * Math.cos(el) * Math.sin(az),
    target[1] + distance * Math.sin(el),
    target[2] + distance * Math.cos(el) * Math.cos(az),
  ];
}

function Set({ camera, children }: { camera: ShotCamera; children: ReactNode }) {
  return (
    <>
      <Backdrop camera={camera} />
      <MarbleSlab size={[16, 0.3, 14]} position={[0, FLOOR - 0.15, -1]} />
      {children}
    </>
  );
}

const single = (azimuth = 4): Pick<Shot, "size" | "lens" | "focus" | "bokeh"> => ({
  size: [800, 1000],
  lens: { target: [0, 0.15, 0], distance: 17, elevation: 4, azimuth, fov: 18 },
  focus: LABEL_FRONT,
  bokeh: 160,
});

export const SHOTS: Record<string, Shot> = {
  hero: {
    size: [1600, 820],
    lens: { target: [0, 0.15, 0.1], distance: 15.5, elevation: 4, azimuth: 2, fov: 16 },
    focus: [0, 0, 0.6],
    bokeh: 140,
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={0} position={[-2.1, 0, 0.45]} rotation={[0, 0.32, 0]} />
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={1} position={[0, 0, -0.25]} rotation={[0, 0.05, 0]} />
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={2} position={[2.1, 0, 0.45]} rotation={[0, -0.3, 0]} />
        <SaltCrystals center={[-3.3, FLOOR, 0.9]} count={22} spread={0.8} />
        <Petals
          color="#b8a2dc"
          items={[
            { position: [3.4, FLOOR + 0.02, 1.4], rotationY: 0.8 },
            { position: [3.0, FLOOR + 0.02, 2.0], rotationY: 2.4, scale: 0.85 },
            { position: [4.1, FLOOR + 0.02, 1.9], rotationY: 4.1, scale: 0.9 },
          ]}
        />
      </Set>
    ),
  },
  "ambre-de-sel": {
    ...single(),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={0} rotation={[0, 0.22, 0]} />
        <SaltCrystals center={[0.6, FLOOR, 1.5]} count={28} spread={1.3} />
      </Set>
    ),
  },
  "vetiver-noir": {
    ...single(),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={1} rotation={[0, 0.22, 0]} />
        <SchistStones position={[1.35, FLOOR, 0.9]} />
        <SchistStones position={[-1.5, FLOOR, 1.6]} seed={9} />
      </Set>
    ),
  },
  "iris-de-craie": {
    ...single(),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={2} rotation={[0, 0.22, 0]} />
        <ChalkBlock position={[1.5, FLOOR, 0.35]} rotationY={-0.35} />
        <Petals
          color="#b8a2dc"
          items={[
            { position: [-1.2, FLOOR + 0.02, 1.5], rotationY: 0.6, scale: 1.5 },
            { position: [-0.5, FLOOR + 0.02, 2.2], rotationY: 2.1, scale: 1.3 },
            { position: [1.1, FLOOR + 0.02, 1.8], rotationY: 3.6, scale: 1.4 },
            { position: [-1.9, FLOOR + 0.02, 2.4], rotationY: 5.0, scale: 1.2 },
          ]}
        />
      </Set>
    ),
  },
  coffret: {
    size: [900, 900],
    lens: { target: [0.1, -0.35, 0.2], distance: 13, elevation: 14, azimuth: 4, fov: 20 },
    focus: [0, -0.4, 0.9],
    bokeh: 140,
    scene: (labels, camera) => (
      <Set camera={camera}>
        <GiftBox position={[1.7, FLOOR, -1.5]} rotationY={-0.45} fonts={LABEL_FONTS} />
        {[0, 1, 2].map((i) => (
          <Flacon
            key={i}
            glass="physical"
            quality="ultra"
            labels={labels}
            colorIndex={i}
            scale={0.62}
            position={[-1.2 + i * 1.05, FLOOR + 0.95 * 0.62, 0.7 - (i === 1 ? 0.35 : 0)]}
            rotation={[0, 0.2 - i * 0.18, 0]}
          />
        ))}
        <Ribbon
          color="#c6a667"
          points={[
            [-2.8, FLOOR + 0.01, 1.2],
            [-1.6, FLOOR + 0.01, 2.0],
            [0.4, FLOOR + 0.01, 1.9],
            [1.9, FLOOR + 0.01, 2.5],
          ]}
        />
      </Set>
    ),
  },
  atelier: {
    size: [800, 1000],
    lens: { target: [0.4, 0.2, 0], distance: 17, elevation: 4, azimuth: 6, fov: 18 },
    focus: LABEL_FRONT,
    bokeh: 160,
    scene: (labels, camera) => (
      <Set camera={camera}>
        <GiftBox position={[1.8, FLOOR, -0.9]} rotationY={-0.55} fonts={LABEL_FONTS} />
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={0} rotation={[0, 0.2, 0]} />
      </Set>
    ),
  },
  frasco: {
    size: [800, 1000],
    lens: { target: [0, 0, 0.8], distance: 7, elevation: 3, azimuth: 14, fov: 18 },
    bokeh: 90,
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={1} rotation={[0, 0.42, 0]} />
      </Set>
    ),
  },
  tapon: {
    size: [800, 1000],
    lens: { target: [0, 1.2, 0.2], distance: 6.5, elevation: 14, azimuth: 10, fov: 18 },
    focus: [0, 1.35, 0.3],
    bokeh: 90,
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon glass="physical" quality="ultra" labels={labels} colorIndex={0} rotation={[0, 0.25, 0]} />
      </Set>
    ),
  },
  minerales: {
    size: [800, 1000],
    lens: { target: [0, -0.75, 0.4], distance: 9, elevation: 16, azimuth: 0, fov: 20 },
    bokeh: 110,
    scene: (_labels, camera) => (
      <Set camera={camera}>
        <ChalkBlock position={[-0.9, FLOOR, -0.4]} rotationY={0.5} />
        <SchistStones position={[0.9, FLOOR, -0.2]} />
        <SaltCrystals center={[0, FLOOR, 1.1]} count={36} spread={1.1} />
      </Set>
    ),
  },
};

function useQuery(name: string, fallback: string) {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get(name) ?? fallback,
    () => fallback,
  );
}

type RenderWindow = { __renderReady?: boolean; __renderSamples?: number };

/**
 * Swaps in a physical camera, builds the path tracer once the set is mounted and
 * accumulates samples every frame; flags the capture script when it has converged.
 */
function PathTracer({ shot, samples }: { shot: Shot; samples: number }) {
  const get = useThree((s) => s.get);
  const set = useThree((s) => s.set);
  const tracer = useRef<WebGLPathTracer | null>(null);

  useEffect(() => {
    const { gl, scene, size } = get();
    const position = orbit(shot.lens);
    const camera = new PhysicalCamera(shot.lens.fov, size.width / size.height, 0.1, 100);
    camera.position.set(...position);
    camera.lookAt(new THREE.Vector3(...shot.lens.target));
    camera.focusDistance = new THREE.Vector3(...position).distanceTo(new THREE.Vector3(...(shot.focus ?? shot.lens.target)));
    camera.bokehSize = shot.bokeh ?? 0;
    camera.apertureBlades = 7;
    camera.updateProjectionMatrix();
    set({ camera });

    const environment = makeStudioEnvironment();
    scene.environment = environment;
    scene.background = environment;

    gl.toneMapping = THREE.AgXToneMapping;
    gl.toneMappingExposure = 1.15;

    const pt = new WebGLPathTracer(gl);
    pt.bounces = 10;
    pt.transmissiveBounces = 20;
    pt.filterGlossyFactor = 0.4;
    pt.multipleImportanceSampling = true;
    pt.tiles.set(2, 2);
    pt.renderDelay = 0;
    pt.fadeDuration = 0;
    pt.minSamples = 0;
    pt.rasterizeScene = false;
    pt.setScene(scene, camera);
    tracer.current = pt;
    return () => {
      tracer.current = null;
      pt.dispose();
      environment.dispose();
    };
  }, [get, set, shot]);

  // Priority 1: the path tracer owns the canvas, R3F's own render is skipped.
  useFrame(() => {
    const pt = tracer.current;
    if (!pt) return;
    pt.renderSample();
    const w = window as unknown as RenderWindow;
    w.__renderSamples = pt.samples;
    if (pt.samples >= samples) w.__renderReady = true;
  }, 1);
  return null;
}

export default function RenderStudio() {
  const name = useQuery("shot", "hero");
  const samples = Number(useQuery("samples", "600"));
  const shot = SHOTS[name] ?? SHOTS.hero;
  const labels = useLabelTextures();
  const cameraInfo: ShotCamera = {
    position: orbit(shot.lens),
    lookAt: shot.lens.target,
    fov: shot.lens.fov,
    aspect: shot.size[0] / shot.size[1],
  };

  return (
    <div id="render-target" style={{ width: shot.size[0], height: shot.size[1], background: "#f7f5f0" }}>
      {labels && (
        <Canvas dpr={2} gl={{ antialias: false, preserveDrawingBuffer: true }}>
          {shot.scene(labels, cameraInfo)}
          <PathTracer shot={shot} samples={samples} />
        </Canvas>
      )}
    </div>
  );
}
