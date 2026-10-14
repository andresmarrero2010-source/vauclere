"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import * as THREE from "three";
import { Flacon, GlassBuffer } from "./flacon";
import { LABEL_FONTS, useLabelTextures } from "./labels";
import { Backdrop, ChalkBlock, GiftBox, MarbleSlab, Petals, Ribbon, SaltCrystals, SchistStones, type ShotCamera } from "./props";

/**
 * Dev-only product photography. Editorial still lifes of the real 3D flacon:
 * window light, white marble, the fragrance's own mineral as props.
 * `npm run render:flacons` captures each shot into src/assets/flacons.
 */

type Vec3 = [number, number, number];
type Shot = {
  size: [number, number];
  camera: { position: Vec3; lookAt: Vec3; fov: number };
  scene: (labels: THREE.Texture[], camera: ShotCamera) => ReactNode;
};

const FLOOR = -0.95;

/** Soft daylight from a window on the left, warm interior bounce, a front reflector. */
function WindowLight() {
  return (
    <>
      <ambientLight intensity={0.3} color="#fff4e8" />
      <directionalLight position={[-6, 7, 4]} intensity={1.6} color="#fff0dc" />
      <directionalLight position={[5, 3, 6]} intensity={0.5} color="#eef1ff" />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={["#8a8072"]} />
        {/* Black cards (negative fill): reflected in the side facets, they draw the glass edges */}
        <Lightformer form="rect" intensity={1} color="#000000" position={[-4.5, 1, -3]} scale={[2.2, 8, 1]} />
        <Lightformer form="rect" intensity={1} color="#000000" position={[4.5, 1, -3]} scale={[2.2, 8, 1]} />
        <Lightformer form="rect" intensity={1} color="#000000" position={[-3.5, 1, 5]} scale={[1.2, 8, 1]} />
        <Lightformer form="rect" intensity={7} color="#fff6ea" position={[-7, 2.5, 1]} scale={[5, 7, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[0, 7, 0]} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#f1e6d6" position={[7, 1, 2]} scale={[4, 6, 1]} />
        {/* Side reflector: lights the label and glass edges without veiling the front facet */}
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[6, 1.5, 4]} scale={[2.5, 5, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#c8a46a" position={[6, 1.5, -6]} scale={[3, 3, 1]} />
      </Environment>
    </>
  );
}

function Set({ camera, children }: { camera: ShotCamera; children: ReactNode }) {
  return (
    <GlassBuffer resolution={2048}>
      <WindowLight />
      <Backdrop camera={camera} />
      <MarbleSlab size={[16, 0.3, 14]} position={[0, FLOOR - 0.15, -1]} />
      <ContactShadows
        position={[0, FLOOR + 0.002, 0]}
        scale={10}
        opacity={0.38}
        blur={2.2}
        far={2}
        resolution={1024}
        color="#3a3128"
      />
      {children}
    </GlassBuffer>
  );
}

const portrait = (camera: Shot["camera"]): Pick<Shot, "size" | "camera"> => ({ size: [800, 1000], camera });

export const SHOTS: Record<string, Shot> = {
  hero: {
    size: [1600, 820],
    camera: { position: [0.3, 0.75, 8.4], lookAt: [0, 0.1, 0], fov: 28 },
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon quality="ultra" labels={labels} colorIndex={0} position={[-2.1, 0, 0.45]} rotation={[0, 0.32, 0]} />
        <Flacon quality="ultra" labels={labels} colorIndex={1} position={[0, 0, -0.25]} rotation={[0, 0.05, 0]} />
        <Flacon quality="ultra" labels={labels} colorIndex={2} position={[2.1, 0, 0.45]} rotation={[0, -0.3, 0]} />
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
    ...portrait({ position: [0.6, 0.6, 10.2], lookAt: [0, 0.1, 0], fov: 30 }),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon quality="ultra" labels={labels} colorIndex={0} rotation={[0, 0.22, 0]} />
        <SaltCrystals center={[0.6, FLOOR, 1.5]} count={28} spread={1.3} />
      </Set>
    ),
  },
  "vetiver-noir": {
    ...portrait({ position: [0.6, 0.6, 10.2], lookAt: [0, 0.1, 0], fov: 30 }),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon quality="ultra" labels={labels} colorIndex={1} rotation={[0, 0.22, 0]} />
        <SchistStones position={[1.35, FLOOR, 0.9]} />
        <SchistStones position={[-1.5, FLOOR, 1.6]} seed={9} />
      </Set>
    ),
  },
  "iris-de-craie": {
    ...portrait({ position: [0.6, 0.6, 10.2], lookAt: [0, 0.1, 0], fov: 30 }),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon quality="ultra" labels={labels} colorIndex={2} rotation={[0, 0.22, 0]} />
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
    camera: { position: [0.6, 1.9, 7.4], lookAt: [0, -0.1, 0], fov: 30 },
    scene: (labels, camera) => (
      <Set camera={camera}>
        <GiftBox position={[1.7, FLOOR, -1.5]} rotationY={-0.45} fonts={LABEL_FONTS} />
        {[0, 1, 2].map((i) => (
          <Flacon
            key={i}
            quality="ultra"
            labels={labels}
            colorIndex={i}
            scale={0.62}
            position={[-1.2 + i * 1.05, FLOOR + 0.95 * 0.62, 0.7 - (i === 1 ? 0.35 : 0)]}
            rotation={[0, 0.2 - i * 0.18, 0]}
          />
        ))}
        <Ribbon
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
    ...portrait({ position: [0.9, 1.05, 8.6], lookAt: [0.3, 0.25, 0], fov: 30 }),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <GiftBox position={[1.8, FLOOR, -0.9]} rotationY={-0.55} fonts={LABEL_FONTS} />
        <Flacon quality="ultra" labels={labels} colorIndex={0} rotation={[0, 0.2, 0]} />
      </Set>
    ),
  },
  frasco: {
    ...portrait({ position: [1.0, 0.45, 3.9], lookAt: [0.05, 0.05, 0], fov: 32 }),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon quality="ultra" labels={labels} colorIndex={1} rotation={[0, 0.42, 0]} />
      </Set>
    ),
  },
  tapon: {
    ...portrait({ position: [0.9, 1.55, 4.3], lookAt: [0, 1.1, 0], fov: 28 }),
    scene: (labels, camera) => (
      <Set camera={camera}>
        <Flacon quality="ultra" labels={labels} colorIndex={0} rotation={[0, 0.25, 0]} />
      </Set>
    ),
  },
  minerales: {
    ...portrait({ position: [0.2, 0.9, 4.6], lookAt: [0, -0.6, 0], fov: 30 }),
    scene: (_labels, camera) => (
      <Set camera={camera}>
        <ChalkBlock position={[-0.9, FLOOR, -0.4]} rotationY={0.5} />
        <SchistStones position={[0.9, FLOOR, -0.2]} />
        <SaltCrystals center={[0, FLOOR, 1.1]} count={36} spread={1.1} />
      </Set>
    ),
  },
};

function useShotName() {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("shot") ?? "hero",
    () => "hero",
  );
}

/** Signals the capture script once transmission and reflection buffers have settled. */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 60) (window as unknown as { __renderReady: boolean }).__renderReady = true;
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
  const shot = SHOTS[name] ?? SHOTS.hero;
  const labels = useLabelTextures();

  return (
    <div id="render-target" style={{ width: shot.size[0], height: shot.size[1], background: "#e6dccd" }}>
      {labels && (
        <Canvas
          dpr={2}
          camera={{ fov: shot.camera.fov, near: 0.1, far: 80, position: shot.camera.position }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.0;
          }}
        >
          <Camera shot={shot} />
          {shot.scene(labels, { ...shot.camera, aspect: shot.size[0] / shot.size[1] })}
          <ReadySignal />
        </Canvas>
      )}
    </div>
  );
}
