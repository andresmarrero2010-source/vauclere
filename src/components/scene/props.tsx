"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeBoxTexture, makeInteriorTexture, makeMarbleTexture, type LabelFonts } from "./textures";

type Vec3 = [number, number, number];

/** Releases a GPU resource (geometry, texture) when it is replaced or unmounted. */
function useDisposable<T extends { dispose: () => void }>(value: T) {
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Polished white marble slab. Its gloss comes from the environment, not a mirror pass. */
export function MarbleSlab({
  size = [9, 0.3, 5],
  position = [0, -1.1, 0],
  seed = 7,
}: {
  size?: Vec3;
  position?: Vec3;
  seed?: number;
}) {
  const map = useDisposable(
    useMemo(() => {
      const t = makeMarbleTexture(seed);
      t.repeat.set(1.4, 0.8);
      return t;
    }, [seed]),
  );
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshPhysicalMaterial map={map} roughness={0.22} clearcoat={0.6} clearcoatRoughness={0.15} envMapIntensity={0.7} />
    </mesh>
  );
}

export type ShotCamera = { position: Vec3; lookAt: Vec3; fov: number; aspect: number };

/**
 * The painted, out-of-focus interior, sized to exactly fill the shot's frame at
 * z = planeZ (so the window and gilded frame land where they were painted).
 */
export function Backdrop({ camera, planeZ = -9 }: { camera: ShotCamera; planeZ?: number }) {
  const map = useDisposable(useMemo(() => makeInteriorTexture(), []));
  const { center, width, height } = useMemo(() => {
    const pos = new THREE.Vector3(...camera.position);
    const dir = new THREE.Vector3(...camera.lookAt).sub(pos).normalize();
    const t = (planeZ - pos.z) / dir.z;
    const h = 2 * t * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.12;
    return { center: pos.add(dir.multiplyScalar(t)), height: h, width: h * camera.aspect * 1.12 };
  }, [camera, planeZ]);
  return (
    <mesh position={center}>
      <planeGeometry args={[width, height]} />
      {/* Emissive picture: lit the same way by the rasteriser and the path tracer */}
      <meshStandardMaterial color="#000000" emissive="#ffffff" emissiveMap={map} emissiveIntensity={1.05} />
    </mesh>
  );
}

/** Irregular cut stone (salt crystal, schist flake, pebble). */
function useRockGeometry(seed: number, detail = 0, squash = 1) {
  const geometry = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(0.5, detail);
    base.deleteAttribute("normal");
    base.deleteAttribute("uv");
    const g = mergeVertices(base);
    base.dispose();
    const r = rng(seed);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).multiplyScalar(0.8 + r() * 0.4);
      pos.setXYZ(i, v.x, v.y * squash, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, [seed, detail, squash]);
  return useDisposable(geometry);
}

/** Coarse sea-salt crystals scattered on the marble. */
export function SaltCrystals({ center = [0, 0, 0], count = 26, spread = 1.4, seed = 21 }: { center?: Vec3; count?: number; spread?: number; seed?: number }) {
  const geo = useRockGeometry(seed, 0, 0.75);
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * spread;
      const s = 0.04 + r() * r() * 0.14;
      return {
        position: [center[0] + Math.cos(a) * d, center[1] + s * 0.3, center[2] + Math.sin(a) * d * 0.55] as Vec3,
        rotation: [r() * Math.PI, r() * Math.PI, r() * Math.PI] as Vec3,
        scale: s,
      };
    });
  }, [center, count, spread, seed]);
  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} geometry={geo} position={it.position} rotation={it.rotation} scale={it.scale}>
          <meshPhysicalMaterial color="#ffffff" roughness={0.12} transmission={0.5} thickness={0.1} ior={1.54} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/** Dark layered schist flakes. */
export function SchistStones({ position = [0, 0, 0], seed = 4 }: { position?: Vec3; seed?: number }) {
  const g1 = useRockGeometry(seed, 1, 0.28);
  const g2 = useRockGeometry(seed + 7, 1, 0.22);
  const g3 = useRockGeometry(seed + 13, 0, 0.35);
  return (
    <group position={position}>
      <mesh geometry={g1} scale={[1.5, 1, 1.1]} position={[0, 0.07, 0]} rotation={[0, 0.5, 0.04]}>
        <meshStandardMaterial color="#3a423f" roughness={0.55} metalness={0.15} flatShading />
      </mesh>
      <mesh geometry={g2} scale={[1.1, 1, 0.8]} position={[0.35, 0.2, 0.08]} rotation={[0.05, -0.4, -0.06]}>
        <meshStandardMaterial color="#4a5450" roughness={0.5} metalness={0.15} flatShading />
      </mesh>
      <mesh geometry={g3} scale={0.5} position={[-0.75, 0.08, 0.35]} rotation={[0, 1.2, 0]}>
        <meshStandardMaterial color="#2f3633" roughness={0.6} flatShading />
      </mesh>
    </group>
  );
}

/** Soft chalk block with a few crumbs. */
export function ChalkBlock({ position = [0, 0, 0], rotationY = 0.4 }: { position?: Vec3; rotationY?: number }) {
  const crumb = useRockGeometry(31, 0, 0.8);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[0.9, 0.5, 0.6]} radius={0.06} smoothness={3} position={[0, 0.25, 0]}>
        <meshStandardMaterial color="#f6f5f0" roughness={1} />
      </RoundedBox>
      {[
        [0.65, 0.04, 0.2, 0.09],
        [0.78, 0.03, -0.12, 0.06],
        [-0.6, 0.03, 0.32, 0.07],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} geometry={crumb} position={[x, y, z]} scale={s}>
          <meshStandardMaterial color="#f4f3ee" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/** Curved petal: an elliptical shape bent along its length. */
function usePetalGeometry() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.16, 0.04, 0.2, 0.3, 0, 0.42);
    shape.bezierCurveTo(-0.2, 0.3, -0.16, 0.04, 0, 0);
    const g = new THREE.ShapeGeometry(shape, 24);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, y * y * 0.6 + x * x * 1.4);
    }
    g.rotateX(-Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, []);
  return useDisposable(geometry);
}

export function Petals({ items, color = "#a993d1" }: { items: { position: Vec3; rotationY: number; scale?: number }[]; color?: string }) {
  const geo = usePetalGeometry();
  return (
    <group>
      {items.map((p, i) => (
        <mesh key={i} geometry={geo} position={p.position} rotation={[0, p.rotationY, 0]} scale={p.scale ?? 1}>
          <meshPhysicalMaterial color={color} roughness={0.55} sheen={1} sheenColor="#efe6ff" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/** Silk ribbon lying on the marble, following a smooth curve. */
export function Ribbon({ points, width = 0.26, color = "#cdaa82" }: { points: Vec3[]; width?: number; color?: string }) {
  // Points arrive as a fresh array literal each render; key the memo on their values.
  const pointsKey = JSON.stringify(points);
  const geometry = useMemo(() => {
    const parsed = JSON.parse(pointsKey) as Vec3[];
    const curve = new THREE.CatmullRomCurve3(parsed.map((p) => new THREE.Vector3(...p)));
    const steps = 160;
    const positions: number[] = [];
    const indices: number[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const side = new THREE.Vector3().crossVectors(up, tan).normalize().multiplyScalar(width / 2);
      // Silk lies in soft waves, slightly lifted where it folds
      const lift = Math.max(0, Math.sin(t * Math.PI * 4)) * 0.07;
      positions.push(p.x - side.x, p.y + lift, p.z - side.z, p.x + side.x, p.y + lift * 0.6, p.z + side.z);
      if (i < steps) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [pointsKey, width]);
  const geo = useDisposable(geometry);
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial color={color} roughness={0.38} sheen={1} sheenColor="#fff4e6" sheenRoughness={0.3} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** The black Vauclère presentation box with a gold-foil wordmark on its front. */
export function GiftBox({ position = [0, 0, 0], rotationY = -0.5, fonts }: { position?: Vec3; rotationY?: number; fonts: LabelFonts }) {
  const { display, sans } = fonts;
  const front = useDisposable(useMemo(() => makeBoxTexture({ display, sans }), [display, sans]));
  const paper = <meshStandardMaterial color="#0f0f11" roughness={0.55} />;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[1.9, 1.3, 1.25]} />
        {/* +x, -x, +y, -y, +z (front), -z */}
        {paper}
      </mesh>
      <mesh position={[0, 0.65, 0.626]}>
        <planeGeometry args={[1.9, 1.3]} />
        <meshStandardMaterial map={front} roughness={0.45} metalness={0.1} />
      </mesh>
      {/* Lid seam */}
      <mesh position={[0, 1.05, 0.628]}>
        <planeGeometry args={[1.9, 0.012]} />
        <meshBasicMaterial color="#2a2a2c" />
      </mesh>
    </group>
  );
}
