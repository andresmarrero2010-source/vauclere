/**
 * Mutable state shared between the DOM (scroll, pointer) and the 3D scene.
 * Read inside useFrame; never put per-frame values in React state.
 */
export const sceneState = {
  /** Index of the fragrance currently in view. */
  active: 0,
  /** Scroll progress through the story section, 0..1. */
  progress: 0,
  /** Pointer position normalised to -1..1. */
  pointerX: 0,
  pointerY: 0,
};

type Listener = () => void;
const listeners = new Set<Listener>();

/** Notify the scene that something changed (used to invalidate demand rendering). */
export function emitSceneChange() {
  listeners.forEach((l) => l());
}

export function onSceneChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setActiveFragrance(index: number) {
  if (sceneState.active === index) return;
  sceneState.active = index;
  emitSceneChange();
}
