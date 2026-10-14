/**
 * Rotation requested by the user (drag or keyboard) for the 3D viewer, in radians.
 * Lives outside React so pointer moves never trigger re-renders.
 */
type Listener = () => void;
const listeners = new Set<Listener>();

export const viewerRotation = {
  target: 0,
  dragging: false,
  set(value: number) {
    this.target = value;
    listeners.forEach((l) => l());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
