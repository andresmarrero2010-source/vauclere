"use client";

import { Environment, Lightformer, MeshTransmissionMaterial, useFBO } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fragrances } from "@/lib/fragrances";
import { sceneState } from "@/lib/scene-state";

export const LIQUID_COLORS = fragrances.map((f) => new THREE.Color(f.liquid));

/** "ultra" is only used for the offline product shots. */
export type Quality = "ultra" | "high" | "low";

const GlassBufferContext = createContext<THREE.Texture | null>(null);

/**
 * Renders what the glass sees once per frame for every flacon inside it, with labels
 * and glass hidden. Without it each glass refracts its own label (ghost copies).
 */
export function GlassBuffer({ resolution = 1024, children }: { resolution?: number; children: ReactNode }) {
  const fbo = useFBO(resolution, resolution, { type: THREE.HalfFloatType });
  useFrame(({ gl, scene, camera }) => {
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (o.userData.hideInGlass && o.visible) {
        o.visible = false;
        hidden.push(o);
      }
    });
    const toneMapping = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    gl.setRenderTarget(fbo);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.toneMapping = toneMapping;
    hidden.forEach((o) => (o.visible = true));
  });
  return <GlassBufferContext.Provider value={fbo.texture}>{children}</GlassBufferContext.Provider>;
}

/** Deterministic pseudo-random generator (Park–Miller), so every render matches. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Cut stone stopper: a jittered icosahedron with flat, polished facets. Each facet
 * gets its own shade of black (vertex colours), like a real piece of basalt.
 */
function useStoneGeometry() {
  const geometry = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(0.5, 1);
    base.deleteAttribute("normal");
    base.deleteAttribute("uv");
    const g = mergeVertices(base);
    base.dispose();
    const pos = g.attributes.position;
    const rand = seededRandom(11);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).multiplyScalar(0.86 + rand() * 0.26);
      pos.setXYZ(i, v.x, Math.max(v.y * 0.74, -0.2), v.z);
    }
    const faceted = g.toNonIndexed();
    g.dispose();
    faceted.computeVertexNormals();
    const colors = new Float32Array(faceted.attributes.position.count * 3);
    for (let f = 0; f < colors.length / 9; f++) {
      const shade = 0.05 + rand() * 0.07 + (rand() > 0.9 ? 0.08 : 0);
      const warm = rand() * 0.012;
      for (let k = 0; k < 3; k++) colors.set([shade + warm, shade, shade - warm * 0.5], f * 9 + k * 3);
    }
    faceted.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return faceted;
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
  /**
   * Flat colour the glass refracts when the scene has nothing behind the flacon.
   * Omit it when the scene has its own backdrop, so the glass refracts the real set.
   */
  backdrop?: THREE.Color;
  /** Paper labels, one per fragrance (see useLabelTextures). */
  labels?: THREE.Texture[] | null;
  /** Fixed fragrance index. When omitted the liquid follows `sceneState.active`. */
  colorIndex?: number;
  /** Snap colour changes instead of easing them (reduced motion, still renders). */
  instant?: boolean;
  /**
   * "transmission": screen-space glass for the live viewer.
   * "physical": plain physically based glass for the path-traced product shots.
   */
  glass?: "transmission" | "physical";
} & Omit<React.ComponentProps<"group">, "children">;

/** The Vauclère flacon: cut-crystal body, tinted perfume, gold collar, black stone stopper. */
export function Flacon({
  quality,
  backdrop,
  labels,
  colorIndex,
  instant = false,
  glass: glassMode = "transmission",
  ...group
}: FlaconProps) {
  const liquid = useRef<THREE.MeshPhysicalMaterial>(null);
  const label = useRef<THREE.MeshStandardMaterial>(null);
  const buffer = useContext(GlassBufferContext);
  const tint = useRef(LIQUID_COLORS[colorIndex ?? 0].clone());
  const stone = useStoneGeometry();
  const glass = useOctagon(0.84, 1.9, 0.05, -0.95);
  const juice = useOctagon(0.62, 1.12, 0.025, -0.72);

  useFrame((_, delta) => {
    const index = colorIndex ?? sceneState.active;
    if (label.current && labels?.[index] && label.current.map !== labels[index]) {
      label.current.map = labels[index];
      label.current.needsUpdate = true;
    }
    if (!liquid.current) return;
    const target = LIQUID_COLORS[index] ?? LIQUID_COLORS[0];
    if (instant || colorIndex !== undefined) tint.current.copy(target);
    else tint.current.lerp(target, 1 - Math.exp(-delta * 2.5));
    liquid.current.attenuationColor.copy(tint.current);
    if (glassMode === "transmission") {
      liquid.current.color.copy(tint.current);
      liquid.current.emissive.copy(tint.current);
    }
  });

  const low = quality === "low";
  const ultra = quality === "ultra";
  const physical = glassMode === "physical";

  return (
    <group {...group}>
      <mesh geometry={glass} userData={{ hideInGlass: true }}>
        {physical ? (
          <meshPhysicalMaterial color="#ffffff" transmission={1} roughness={0} ior={1.5} thickness={1.4} metalness={0} />
        ) : (
        <MeshTransmissionMaterial
          {...(buffer ? { buffer } : {})}
          samples={ultra ? 12 : low ? 4 : 6}
          resolution={ultra ? 2048 : low ? 640 : 1024}
          backside={!low}
          backsideThickness={0.4}
          thickness={0.35}
          roughness={0.02}
          ior={1.5}
          chromaticAberration={0.03}
          envMapIntensity={1.1}
          anisotropy={0}
          anisotropicBlur={0}
          distortion={0}
          color="#f7f8f6"
          {...(backdrop ? { background: backdrop } : {})}
        />
        )}
      </mesh>
      <mesh geometry={juice}>
        {/* Perfume: clear, tinted by attenuation, with a faint glow where light passes */}
        <meshPhysicalMaterial
          ref={liquid}
          color={physical ? "#ffffff" : LIQUID_COLORS[colorIndex ?? 0]}
          emissive={physical ? "#000000" : LIQUID_COLORS[colorIndex ?? 0]}
          emissiveIntensity={physical ? 0 : 0.35}
          roughness={physical ? 0 : 0.03}
          transmission={1}
          thickness={1.5}
          ior={1.36}
          attenuationColor={LIQUID_COLORS[colorIndex ?? 0]}
          attenuationDistance={physical ? 1.1 : 3}
          clearcoat={physical ? 0 : 1}
        />
      </mesh>
      {/* Polished gold collar */}
      <mesh position={[0, 1.07, 0]}>
        <cylinderGeometry args={[0.215, 0.235, 0.26, 48]} />
        <meshStandardMaterial color="#c6a667" metalness={1} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.965, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.035, 48]} />
        <meshStandardMaterial color="#b39253" metalness={1} roughness={0.26} />
      </mesh>
      {labels && (
        // Paper label on the front facet (apothem of the bevelled octagon)
        <mesh position={[0, -0.02, 0.832]} userData={{ hideInGlass: true }}>
          <planeGeometry args={[0.5, 0.717]} />
          <meshStandardMaterial ref={label} map={labels[colorIndex ?? 0]} roughness={0.55} />
        </mesh>
      )}
      <mesh geometry={stone} position={[0, 1.38, 0]} rotation={[0.08, 0.6, 0]}>
        {/* Polished black basalt */}
        <meshPhysicalMaterial vertexColors roughness={0.16} clearcoat={1} clearcoatRoughness={0.06} flatShading />
      </mesh>
    </group>
  );
}

// [x, z, intensity] for six vertical light strips around the subject.
const STUDIO_STRIPS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  return [Math.sin(a) * 5, Math.cos(a) * 5, i % 2 ? 0.7 : 2.4] as const;
});

/**
 * Black studio ringed by alternating light strips: each facet reflects a different
 * strip, so neighbouring faces read light/dark and flash as the flacon turns.
 * Kept soft so the polished black stopper still reads as black on a black page.
 */
export function Studio() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0b0b0d"]} />
        {STUDIO_STRIPS.map(([x, z, intensity], i) => (
          <Lightformer key={i} form="rect" intensity={intensity} position={[x, 1, z]} scale={[1.4, 9, 1]} />
        ))}
        <Lightformer form="rect" intensity={1.6} position={[0, 6, 0]} scale={[5, 5, 1]} />
        <Lightformer form="ring" color="#f6ead9" intensity={3} position={[2.4, 3, 4]} scale={1.1} />
      </Environment>
    </>
  );
}

export function applyToneMapping(gl: THREE.WebGLRenderer) {
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
}
