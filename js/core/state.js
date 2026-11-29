export const simState = {
  cur: 0,
  wires: [],
  sel: null,
  drag: null,
  showGuide: false,
  done: false,
  state: {},
  solved: new Set(),
  snapshots: {},
  started: false,
  tutorialStep: 0,
  skipWireClick: false,
};

export function addWire(a, b) {
  if (a === b) return;
  if (
    simState.wires.some(
      (w) => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a),
    )
  )
    return;
  simState.wires.push([a, b]);
}
