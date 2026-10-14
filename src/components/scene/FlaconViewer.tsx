"use client";

import { ContactShadows, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { onSceneChange } from "@/lib/scene-state";
import { applyToneMapping, Flacon, GlassBuffer, Studio, type Quality } from "./flacon";
import { useLabelTextures } from "./labels";
import { viewerRotation } from "./viewer-rotation";

const CAMERA_FOV = 26;
const CAMERA_Y = 1.5;
const LOOK_AT = new THREE.Vector3(0, 0.2, 0);
// Framing box (world units) that must stay in view at any aspect ratio.
const FRAME_W = 2.6;
const FRAME_H = 3.7;
const BASE_ROTATION = -Math.PI / 8;

function CameraFit() {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const distance = useMemo(() => {
    const halfFov = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
    const aspect = size.width / size.height;
    return Math.max(FRAME_H / 2 / Math.tan(halfFov), FRAME_W / 2 / (Math.tan(halfFov) * aspect));
  }, [size.width, size.height]);

  // Read the camera through get() so the hook's returned value is never mutated.
  useEffect(() => {
    const { camera, invalidate } = get();
    camera.position.set(0, CAMERA_Y, distance);
    camera.lookAt(LOOK_AT);
    invalidate(2);
  }, [get, distance]);
  return null;
}

/** Eases the flacon toward the rotation set by drag/keyboard; idles slowly when allowed. */
function Turntable({ reducedMotion, children }: { reducedMotion: boolean; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => onSceneChange(() => invalidate(2)), [invalidate]);
  useEffect(() => viewerRotation.subscribe(() => invalidate()), [invalidate]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (!reducedMotion && !viewerRotation.dragging) viewerRotation.target += delta * 0.12;
    const target = BASE_ROTATION + viewerRotation.target;
    if (reducedMotion) {
      g.rotation.y = target;
      return;
    }
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target, 6, delta);
  });

  return <group ref={group}>{children}</group>;
}

type Props = {
  reducedMotion: boolean;
  inView: boolean;
  backdrop: string;
  onReady: () => void;
};

export default function FlaconViewer({ reducedMotion, inView, backdrop, onReady }: Props) {
  const [quality, setQuality] = useState<Quality>(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? "low" : "high",
  );
  const backdropColor = useMemo(() => new THREE.Color(backdrop), [backdrop]);
  const frameloop = !inView ? "never" : reducedMotion ? "demand" : "always";
  const labels = useLabelTextures();

  return (
    <Canvas
      frameloop={frameloop}
      dpr={quality === "low" ? [1, 1.5] : [1, 2]}
      camera={{ fov: CAMERA_FOV, near: 0.1, far: 40, position: [0, CAMERA_Y, 8] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        applyToneMapping(gl);
        requestAnimationFrame(onReady);
      }}
    >
      <color attach="background" args={[backdrop]} />
      <PerformanceMonitor onDecline={() => setQuality("low")} />
      <Studio />
      <CameraFit />
      <ContactShadows
        position={[0, -0.95, 0]}
        scale={3}
        opacity={0.38}
        blur={2.4}
        far={1.6}
        resolution={quality === "low" ? 256 : 512}
        frames={reducedMotion ? 1 : Infinity}
        color="#1c2627"
      />
      <GlassBuffer resolution={quality === "low" ? 640 : 1024}>
        <Turntable reducedMotion={reducedMotion}>
          <Flacon quality={quality} backdrop={backdropColor} labels={labels} instant={reducedMotion} />
        </Turntable>
      </GlassBuffer>
    </Canvas>
  );
}
