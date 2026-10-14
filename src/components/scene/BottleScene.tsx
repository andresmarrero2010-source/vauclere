"use client";

import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  PerformanceMonitor,
  RoundedBox,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fragrances } from "@/lib/fragrances";
import { onSceneChange, sceneState } from "@/lib/scene-state";

const PAGE_BG = "#d8ddd9";
const PAGE_BG_COLOR = new THREE.Color(PAGE_BG);
const LIQUID_COLORS = fragrances.map((f) => new THREE.Color(f.liquid));
const LOOK_AT = new THREE.Vector3(0, 0.2, 0);
const CAMERA_Y = 1.5;

// [x, z, intensity] for six vertical light strips around the flacon.
const STUDIO_STRIPS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  return [Math.sin(a) * 5, Math.cos(a) * 5, i % 2 ? 1.6 : 5] as const;
});
const CAMERA_FOV = 26;

// Framing box in world units (flacon + slab) that must stay in view at any aspect ratio.
const FRAME_W = 3.6;
const FRAME_H = 4.7;

type Quality = "high" | "low";

/** Rough-cut stone stopper: a jittered icosahedron rendered with flat shading. */
function useStoneGeometry() {
  const geometry = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(0.5, 1);
    base.deleteAttribute("normal");
    base.deleteAttribute("uv");
    const g = mergeVertices(base);
    base.dispose();
    const pos = g.attributes.position;
    let seed = 11;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).multiplyScalar(0.86 + rand() * 0.26);
      pos.setXYZ(i, v.x, Math.max(v.y * 0.74, -0.2), v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/**
 * Octagonal prism with bevelled edges, standing on y = bottom.
 * The bevels are what catch the light and make the cut glass sparkle.
 */
function useOctagon(radius: number, height: number, bevel: number, bottom: number) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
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
  }, [radius, height, bevel, bottom]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function Flacon({ quality, reducedMotion }: { quality: Quality; reducedMotion: boolean }) {
  const spin = useRef<THREE.Group>(null);
  const liquid = useRef<THREE.MeshPhysicalMaterial>(null);
  const tint = useRef(LIQUID_COLORS[0].clone());
  const stone = useStoneGeometry();
  const glass = useOctagon(0.84, 1.9, 0.05, -0.95);
  const juice = useOctagon(0.62, 1.12, 0.025, -0.72);

  useFrame((state, delta) => {
    const target = LIQUID_COLORS[sceneState.active] ?? LIQUID_COLORS[0];
    if (liquid.current) {
      if (reducedMotion) tint.current.copy(target);
      else tint.current.lerp(target, 1 - Math.exp(-delta * 2.5));
      liquid.current.color.copy(tint.current);
      liquid.current.emissive.copy(tint.current);
    }
    const g = spin.current;
    if (!g || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const targetY = -Math.PI / 8 + t * 0.1 + sceneState.progress * Math.PI * 1.5;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, delta);
  });

  const lowQuality = quality === "low";

  return (
    <group>
      {/* Limestone slab: static, so the shadow stays put while the flacon turns */}
      <RoundedBox args={[2.5, 0.22, 1.55]} radius={0.025} smoothness={2} position={[0, -1.06, 0]}>
        <meshStandardMaterial color="#b9c0ba" roughness={0.95} envMapIntensity={0.6} />
      </RoundedBox>
      <ContactShadows
        position={[0, -0.948, 0]}
        scale={2.6}
        opacity={0.42}
        blur={2.6}
        far={1.6}
        resolution={lowQuality ? 256 : 512}
        frames={reducedMotion ? 1 : Infinity}
        color="#1c2627"
      />

      <group ref={spin} rotation={[0, -Math.PI / 8, 0]}>
        {/* Octagonal cut-crystal body */}
        <mesh geometry={glass}>
          <MeshTransmissionMaterial
            samples={lowQuality ? 4 : 6}
            resolution={lowQuality ? 640 : 1024}
            backside={!lowQuality}
            backsideThickness={0.4}
            thickness={0.35}
            roughness={0.02}
            ior={1.5}
            chromaticAberration={0.06}
            envMapIntensity={1.6}
            anisotropy={0.1}
            distortion={0}
            color="#f3f6f4"
            background={PAGE_BG_COLOR}
          />
        </mesh>
        {/* Liquid, sitting on a thick glass base */}
        <mesh geometry={juice}>
          <meshPhysicalMaterial
            ref={liquid}
            color={LIQUID_COLORS[0]}
            emissive={LIQUID_COLORS[0]}
            emissiveIntensity={0.28}
            roughness={0.1}
            clearcoat={1}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Pewter neck */}
        <mesh position={[0, 1.06, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.24, 24]} />
          <meshStandardMaterial color="#a9b0ab" metalness={1} roughness={0.42} />
        </mesh>
        {/* Stone stopper */}
        <mesh geometry={stone} position={[0, 1.38, 0]} rotation={[0.08, 0.6, 0]}>
          <meshStandardMaterial color="#6f6c66" roughness={0.95} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/** Fits the framing box to any aspect ratio and adds a slight pointer parallax. */
function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);

  const distance = useMemo(() => {
    const halfFov = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
    const aspect = size.width / size.height;
    const byHeight = FRAME_H / 2 / Math.tan(halfFov);
    const byWidth = FRAME_W / 2 / (Math.tan(halfFov) * aspect);
    return Math.max(byHeight, byWidth);
  }, [size.width, size.height]);

  // Read the camera through get() so the hook's returned value is never mutated.
  useEffect(() => {
    const { camera, invalidate } = get();
    camera.position.set(0, CAMERA_Y, distance);
    camera.lookAt(LOOK_AT);
    invalidate(2);
  }, [get, distance]);

  useFrame(({ camera }, delta) => {
    if (reducedMotion) return;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, sceneState.pointerX * 0.35, 2.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, CAMERA_Y - sceneState.pointerY * 0.2, 2.5, delta);
    camera.position.z = distance;
    camera.lookAt(LOOK_AT);
  });
  return null;
}

/**
 * In demand mode, re-render when the active fragrance changes. Two frames: the glass
 * captures its transmission buffer before the liquid colour updates in the same frame.
 */
function InvalidateOnChange() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => onSceneChange(() => invalidate(2)), [invalidate]);
  return null;
}

type Props = {
  reducedMotion: boolean;
  /** Whether the stage is on screen; rendering pauses when it is not. */
  inView: boolean;
  onReady: () => void;
};

export default function BottleScene({ reducedMotion, inView, onReady }: Props) {
  const [quality, setQuality] = useState<Quality>(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "low" : "high",
  );
  const frameloop = !inView ? "never" : reducedMotion ? "demand" : "always";

  return (
    <Canvas
      frameloop={frameloop}
      dpr={quality === "low" ? [1, 1.5] : [1, 2]}
      camera={{ fov: CAMERA_FOV, near: 0.1, far: 40, position: [0, CAMERA_Y, 8] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // Wait one frame so the first visible frame is fully lit.
        requestAnimationFrame(onReady);
      }}
    >
      <color attach="background" args={[PAGE_BG]} />
      <PerformanceMonitor onDecline={() => setQuality("low")} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      {/*
        Dark studio ringed by alternating light strips: each facet reflects a different
        strip, so neighbouring faces read light/dark and flash as the flacon turns.
      */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#1f2626"]} />
        {STUDIO_STRIPS.map(([x, z, intensity], i) => (
          <Lightformer key={i} form="rect" intensity={intensity} position={[x, 1, z]} scale={[1.4, 9, 1]} />
        ))}
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} scale={[5, 5, 1]} />
        <Lightformer form="ring" color="#f6ead9" intensity={6} position={[2.4, 3, 4]} scale={1.1} />
      </Environment>
      <CameraRig reducedMotion={reducedMotion} />
      <InvalidateOnChange />
      <Flacon quality={quality} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
