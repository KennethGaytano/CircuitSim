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

export function isSameComponentConnection(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const aSeparator = a.lastIndexOf(".");
  const bSeparator = b.lastIndexOf(".");
  return (
    aSeparator >= 0 &&
    bSeparator >= 0 &&
    a.slice(0, aSeparator) === b.slice(0, bSeparator)
  );
}

export function addWire(a, b) {
  if (a === b || isSameComponentConnection(a, b)) return false;
  if (
    simState.wires.some(
      (w) => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a),
    )
  )
    return false;
  simState.wires.push([a, b]);
  return true;
}
