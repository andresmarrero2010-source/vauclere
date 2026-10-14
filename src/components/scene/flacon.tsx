"use client";

import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fragrances } from "@/lib/fragrances";
import { sceneState } from "@/lib/scene-state";

export const LIQUID_COLORS = fragrances.map((f) => new THREE.Color(f.liquid));

/** "ultra" is only used for the offline product shots. */
export type Quality = "ultra" | "high" | "low";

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

type FlaconProps = {
  quality: Quality;
  /** Colour the glass refracts: must match whatever is behind the canvas. */
  backdrop: THREE.Color;
  /** Fixed fragrance index. When omitted the liquid follows `sceneState.active`. */
  colorIndex?: number;
  /** Snap colour changes instead of easing them (reduced motion, still renders). */
  instant?: boolean;
} & Omit<React.ComponentProps<"group">, "children">;

/** The Vauclère flacon: cut-crystal body, tinted liquid, pewter neck and stone stopper. */
export function Flacon({ quality, backdrop, colorIndex, instant = false, ...group }: FlaconProps) {
  const liquid = useRef<THREE.MeshPhysicalMaterial>(null);
  const tint = useRef(LIQUID_COLORS[colorIndex ?? 0].clone());
  const stone = useStoneGeometry();
  const glass = useOctagon(0.84, 1.9, 0.05, -0.95);
  const juice = useOctagon(0.62, 1.12, 0.025, -0.72);

  useFrame((_, delta) => {
    if (!liquid.current) return;
    const target = LIQUID_COLORS[colorIndex ?? sceneState.active] ?? LIQUID_COLORS[0];
    if (instant || colorIndex !== undefined) tint.current.copy(target);
    else tint.current.lerp(target, 1 - Math.exp(-delta * 2.5));
    liquid.current.color.copy(tint.current);
    liquid.current.emissive.copy(tint.current);
  });

  const low = quality === "low";
  const ultra = quality === "ultra";

  return (
    <group {...group}>
      <mesh geometry={glass}>
        <MeshTransmissionMaterial
          samples={ultra ? 12 : low ? 4 : 6}
          resolution={ultra ? 2048 : low ? 640 : 1024}
          backside={!low}
          backsideThickness={0.4}
          thickness={0.35}
          roughness={0.02}
          ior={1.5}
          chromaticAberration={0.06}
          envMapIntensity={1.6}
          anisotropy={0.1}
          distortion={0}
          color="#f3f6f4"
          background={backdrop}
        />
      </mesh>
      <mesh geometry={juice}>
        <meshPhysicalMaterial
          ref={liquid}
          color={LIQUID_COLORS[colorIndex ?? 0]}
          emissive={LIQUID_COLORS[colorIndex ?? 0]}
          emissiveIntensity={0.28}
          roughness={0.1}
          clearcoat={1}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.24, 24]} />
        <meshStandardMaterial color="#a9b0ab" metalness={1} roughness={0.42} />
      </mesh>
      <mesh geometry={stone} position={[0, 1.38, 0]} rotation={[0.08, 0.6, 0]}>
        <meshStandardMaterial color="#6f6c66" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

// [x, z, intensity] for six vertical light strips around the subject.
const STUDIO_STRIPS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  return [Math.sin(a) * 5, Math.cos(a) * 5, i % 2 ? 1.6 : 5] as const;
});

/**
 * Dark studio ringed by alternating light strips: each facet reflects a different
 * strip, so neighbouring faces read light/dark and flash as the flacon turns.
 */
export function Studio() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#1f2626"]} />
        {STUDIO_STRIPS.map(([x, z, intensity], i) => (
          <Lightformer key={i} form="rect" intensity={intensity} position={[x, 1, z]} scale={[1.4, 9, 1]} />
        ))}
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} scale={[5, 5, 1]} />
        <Lightformer form="ring" color="#f6ead9" intensity={6} position={[2.4, 3, 4]} scale={1.1} />
      </Environment>
    </>
  );
}

export function applyToneMapping(gl: THREE.WebGLRenderer) {
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
}
