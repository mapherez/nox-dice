// The same camera projection drives the meshes and their touch targets.
export const portraitCamera = { pitch: 47, distance: 12, width: 4.55, height: 3.92 };

export function portraitSlot(index: number, count: number) {
  const firstRow = count <= 3 ? count : Math.ceil(count / 2);
  const front = index >= firstRow;
  const length = front ? count - firstRow : firstRow;
  const column = front ? index - firstRow : index;
  const depth = count <= 3 ? 0 : front ? 1.08 : -1.08;
  const x = (column - (length - 1) / 2) * 1.44;
  const { pitch, distance, width, height } = portraitCamera;
  const tilt = (pitch * Math.PI) / 180;
  const scale = distance / (distance - depth * Math.cos(tilt));
  return {
    x,
    depth,
    left: 50 + (100 * x * scale) / width + '%',
    top: 50 + (100 * depth * Math.sin(tilt) * scale) / height + '%',
  };
}
