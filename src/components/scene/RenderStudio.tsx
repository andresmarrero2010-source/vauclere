"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";
import { applyToneMapping, Flacon, Studio } from "./flacon";

/**
 * Dev-only product photography. Each shot renders the real 3D flacon with a fixed
 * colour, angle and backdrop; `npm run render:flacons` captures them into src/assets.
 */
export const NIEVE = "#f5f6f3";
export const ARDOISE = "#1c2627";

type Placement = { index: number; position?: [number, number, number]; rotationY?: number; scale?: number };
type Shot = {
  size: [number, number];
  backdrop: string;
  flacons: Placement[];
  camera: { position: [number, number, number]; lookAt: [number, number, number]; fov: number };
  shadowY?: number;
};

const single = (index: number, backdrop = NIEVE): Shot => ({
  size: [640, 800],
  backdrop,
  flacons: [{ index, rotationY: -Math.PI / 8 + 0.2 }],
  camera: { position: [0, 1.5, 8.6], lookAt: [0, 0.25, 0], fov: 26 },
});

export const SHOTS: Record<string, Shot> = {
  "ambre-de-sel": single(0),
  "vetiver-noir": single(1),
  "iris-de-craie": single(2),
  "iris-oscuro": single(2, ARDOISE),
  "vetiver-oscuro": single(1, ARDOISE),
  "ambre-oscuro": single(0, ARDOISE),
  trio: {
    size: [1280, 720],
    backdrop: NIEVE,
    flacons: [
      { index: 0, position: [-2.15, 0, 0.3], rotationY: 0.25 },
      { index: 1, position: [0, 0, -0.35], rotationY: -Math.PI / 8 },
      { index: 2, position: [2.15, 0, 0.3], rotationY: -0.45 },
    ],
    camera: { position: [0, 1.9, 10.5], lookAt: [0, 0.2, 0], fov: 30 },
  },
  coffret: {
    size: [800, 800],
    backdrop: NIEVE,
    flacons: [
      { index: 0, position: [-1.05, 0, 0.45], rotationY: 0.3, scale: 0.62 },
      { index: 1, position: [0, 0, -0.5], rotationY: -0.2, scale: 0.62 },
      { index: 2, position: [1.05, 0, 0.45], rotationY: -0.6, scale: 0.62 },
    ],
    camera: { position: [0, 3.6, 6.2], lookAt: [0, -0.3, 0], fov: 30 },
    shadowY: -0.95 * 0.62,
  },
  tapon: {
    size: [640, 800],
    backdrop: ARDOISE,
    flacons: [{ index: 0, rotationY: -Math.PI / 8 + 0.15 }],
    camera: { position: [0.9, 2.5, 5.4], lookAt: [0, 0.95, 0], fov: 24 },
  },
};

function useShotName() {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("shot") ?? "trio",
    () => "trio",
  );
}

/** Signals the capture script once the transmission buffers have settled. */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 40) (window as unknown as { __renderReady: boolean }).__renderReady = true;
  });
  return null;
}

function Camera({ shot }: { shot: Shot }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { camera } = get();
    camera.position.set(...shot.camera.position);
    camera.lookAt(new THREE.Vector3(...shot.camera.lookAt));
  }, [get, shot]);
  return null;
}

export default function RenderStudio() {
  const name = useShotName();
  const shot = SHOTS[name] ?? SHOTS.trio;
  const backdrop = useMemo(() => new THREE.Color(shot.backdrop), [shot.backdrop]);

  return (
    <div
      id="render-target"
      style={{ width: shot.size[0], height: shot.size[1], background: shot.backdrop }}
    >
      <Canvas
        dpr={2}
        camera={{ fov: shot.camera.fov, near: 0.1, far: 60, position: shot.camera.position }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => applyToneMapping(gl)}
      >
        <color attach="background" args={[shot.backdrop]} />
        <Studio />
        <Camera shot={shot} />
        <ContactShadows
          position={[0, shot.shadowY ?? -0.95, 0]}
          scale={9}
          opacity={shot.backdrop === ARDOISE ? 0.6 : 0.36}
          blur={2.4}
          far={1.6}
          resolution={1024}
          color="#1c2627"
        />
        {shot.flacons.map((f, i) => (
          <Flacon
            key={i}
            quality="ultra"
            backdrop={backdrop}
            colorIndex={f.index}
            position={f.position ?? [0, 0, 0]}
            rotation={[0, f.rotationY ?? 0, 0]}
            scale={f.scale ?? 1}
          />
        ))}
        <ReadySignal />
      </Canvas>
    </div>
  );
}
