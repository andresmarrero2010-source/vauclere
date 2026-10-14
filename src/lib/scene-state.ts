/**
 * Which fragrance the 3D flacon shows. Shared between the DOM and the scene;
 * read inside useFrame, never through React state.
 */
export const sceneState = {
  active: 0,
};

type Listener = () => void;
const listeners = new Set<Listener>();

/** Subscribe to changes (used to invalidate demand rendering). */
export function onSceneChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setActiveFragrance(index: number) {
  if (sceneState.active === index) return;
  sceneState.active = index;
  listeners.forEach((l) => l());
}
