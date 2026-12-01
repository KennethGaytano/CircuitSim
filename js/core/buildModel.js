import { ACTS } from "../config/activities.js";

const TYPE_LABELS = {
  bat: "Battery 9V",
  src: "Power source",
  sw: "Switch",
  sw3: "Three-way switch",
  lamp: "Lamp",
  brk: "Breaker",
  out: "Outlet",
};

const TERMINAL_COLORS = {
  "+": "#d32f2f",
  "−": "#555555",
  L: "#d32f2f",
  N: "#2563eb",
  IN: "#d32f2f",
  OUT: "#d32f2f",
  COM: "#d32f2f",
  A: "#888888",
  B: "#888888",
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function createTerminals(comp) {
  return comp.terms.map((term) => ({
    id: term.n,
    label: term.lab,
    side: term.s,
    dy: term.dy,
    color: term.col || TERMINAL_COLORS[term.lab] || "#888888",
  }));
}

export function getBuildPalette(activityIndex) {
  const activity = ACTS[activityIndex];
  const counts = new Map();

  activity.comps.forEach((comp) => {
    const entry = counts.get(comp.type) || {
      type: comp.type,
      label: TYPE_LABELS[comp.type] || comp.name,
      limit: 0,
    };
    entry.limit += 1;
    counts.set(comp.type, entry);
  });

  return [...counts.values()];
}

const BUILD_SAVE_KEY = "circuitsim-build-v1";
const BUILD_SAVE_VERSION = 4;

function readBuildSave() {
  try {
    const data = JSON.parse(localStorage.getItem(BUILD_SAVE_KEY) || "null");
    if (!data) return { version: BUILD_SAVE_VERSION, builds: {} };
    if (data.version === BUILD_SAVE_VERSION && data.builds && typeof data.builds === "object") return data;
    if (
      (data.version === 2 || data.version === 3) &&
      data.builds &&
      typeof data.builds === "object"
    ) {
      return {
        version: BUILD_SAVE_VERSION,
        builds: Object.fromEntries(
          Object.entries(data.builds).map(([activityIndex, snapshot]) => [
            activityIndex,
            migrateSavedBuild(snapshot),
          ]),
        ),
      };
    }
    if (data.version === 1 && Number.isInteger(data.activityIndex)) {
      const { version: _version, ...snapshot } = data;
      return {
        version: BUILD_SAVE_VERSION,
        builds: { [String(data.activityIndex)]: migrateSavedBuild(snapshot) },
      };
    }
    return { version: BUILD_SAVE_VERSION, builds: {} };
  } catch (_) {
    return { version: BUILD_SAVE_VERSION, builds: {} };
  }
}

function writeBuildSave(store) {
  localStorage.setItem(BUILD_SAVE_KEY, JSON.stringify(store));
}

export function hasSavedBuildState(activityIndex = buildState.activityIndex) {
  const store = readBuildSave();
  return !!store.builds[String(activityIndex)];
}

export function createEmptyBuildState(activityIndex = 0) {
  return {
    activityIndex,
    components: [],
    wires: [],
    selectedId: null,
    armedType: null,
    viewMode: "3d",
    interactionMode: "view",
    history: { undo: [], redo: [] },
    sim: { status: "idle", running: false, message: "Build mode is ready." },
  };
}

export const buildState = createEmptyBuildState(0);

export function getBuildActivity() {
  return ACTS[buildState.activityIndex];
}

export function loadBuildActivity(activityIndex, options = {}) {
  if (options.restoreSaved && restoreSavedBuildState(activityIndex)) return buildState;
  const next = createEmptyBuildState(activityIndex);
  Object.keys(buildState).forEach((key) => delete buildState[key]);
  Object.assign(buildState, next);
  return buildState;
}

export function buildComponentTemplate(type) {
  const activity = getBuildActivity();
  const sample = activity.comps.find((comp) => comp.type === type);
  if (!sample) return null;
  return {
    type,
    name: TYPE_LABELS[type] || sample.name,
    h: sample.h || 50,
    terminals: createTerminals(sample),
  };
}

const BUILD_3D_BOUNDS = { minX: -110, maxX: 110, minY: -90, maxY: 90 };
export const BUILD_2D_BOUNDS = { minX: -10, maxX: 370, minY: 35, maxY: 225 };

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function mapBuild3DTo2D(x, y) {
  const px = clamp(Number.isFinite(x) ? x : 0, BUILD_3D_BOUNDS.minX, BUILD_3D_BOUNDS.maxX);
  const py = clamp(Number.isFinite(y) ? y : 0, BUILD_3D_BOUNDS.minY, BUILD_3D_BOUNDS.maxY);
  return {
    x: px,
    y: py,
    x2d: BUILD_2D_BOUNDS.maxX - ((px - BUILD_3D_BOUNDS.minX) / (BUILD_3D_BOUNDS.maxX - BUILD_3D_BOUNDS.minX)) * (BUILD_2D_BOUNDS.maxX - BUILD_2D_BOUNDS.minX),
    y2d: BUILD_2D_BOUNDS.minY + ((py - BUILD_3D_BOUNDS.minY) / (BUILD_3D_BOUNDS.maxY - BUILD_3D_BOUNDS.minY)) * (BUILD_2D_BOUNDS.maxY - BUILD_2D_BOUNDS.minY),
  };
}

export function mapBuild2DTo3D(x2d, y2d) {
  const px = clamp(Number.isFinite(x2d) ? x2d : BUILD_2D_BOUNDS.minX, BUILD_2D_BOUNDS.minX, BUILD_2D_BOUNDS.maxX);
  const py = clamp(Number.isFinite(y2d) ? y2d : BUILD_2D_BOUNDS.minY, BUILD_2D_BOUNDS.minY, BUILD_2D_BOUNDS.maxY);
  return {
    x: BUILD_3D_BOUNDS.maxX - ((px - BUILD_2D_BOUNDS.minX) / (BUILD_2D_BOUNDS.maxX - BUILD_2D_BOUNDS.minX)) * (BUILD_3D_BOUNDS.maxX - BUILD_3D_BOUNDS.minX),
    y: BUILD_3D_BOUNDS.minY + ((py - BUILD_2D_BOUNDS.minY) / (BUILD_2D_BOUNDS.maxY - BUILD_2D_BOUNDS.minY)) * (BUILD_3D_BOUNDS.maxY - BUILD_3D_BOUNDS.minY),
    x2d: px,
    y2d: py,
  };
}

function normalizeSavedComponentCoordinates(component) {
  if (!component || typeof component !== "object") return component;
  const has3D = Number.isFinite(component.x) && Number.isFinite(component.y);
  const has2D = Number.isFinite(component.x2d) && Number.isFinite(component.y2d);
  if (has3D) return { ...component, ...mapBuild3DTo2D(component.x, component.y) };
  if (has2D) return { ...component, ...mapBuild2DTo3D(component.x2d, component.y2d) };
  return component;
}

function migrateSavedBuild(snapshot) {
  if (!snapshot || typeof snapshot !== "object") return snapshot;
  return {
    ...snapshot,
    components: Array.isArray(snapshot.components)
      ? snapshot.components.map(normalizeSavedComponentCoordinates)
      : snapshot.components,
  };
}

export function createBuildComponent(type, position = {}) {
  const template = buildComponentTemplate(type);
  if (!template) return null;
  const count = countPlacedComponents(type) + 1;
  const has3D = Number.isFinite(position.x) && Number.isFinite(position.y);
  const has2D = Number.isFinite(position.x2d) && Number.isFinite(position.y2d);
  let point = has3D
    ? mapBuild3DTo2D(position.x, position.y)
    : has2D
      ? mapBuild2DTo3D(position.x2d, position.y2d)
      : mapBuild3DTo2D(0, 0);
  if (Number.isFinite(position.x) && !Number.isFinite(position.y)) point = { ...point, x: clamp(position.x, BUILD_3D_BOUNDS.minX, BUILD_3D_BOUNDS.maxX) };
  if (Number.isFinite(position.y) && !Number.isFinite(position.x)) point = { ...point, y: clamp(position.y, BUILD_3D_BOUNDS.minY, BUILD_3D_BOUNDS.maxY) };
  if (Number.isFinite(position.x2d) && !Number.isFinite(position.y2d)) point = { ...point, x2d: clamp(position.x2d, BUILD_2D_BOUNDS.minX, BUILD_2D_BOUNDS.maxX) };
  if (Number.isFinite(position.y2d) && !Number.isFinite(position.x2d)) point = { ...point, y2d: clamp(position.y2d, BUILD_2D_BOUNDS.minY, BUILD_2D_BOUNDS.maxY) };
  return {
    id: uid(type),
    type,
    name: template.name + (type === "lamp" ? ` ${count}` : ""),
    x: point.x,
    y: point.y,
    z: 0,
    x2d: point.x2d,
    y2d: point.y2d,
    h: template.h,
    rotation: 0,
    terminals: template.terminals,
    props: {},
    state: { on: false, position: "A", lit: false, bypassed: false },
  };
}

export function countPlacedComponents(type) {
  return buildState.components.filter((comp) => comp.type === type).length;
}

export function canPlaceComponent(type) {
  const paletteItem = getBuildPalette(buildState.activityIndex).find(
    (item) => item.type === type,
  );
  if (!paletteItem) return false;
  return countPlacedComponents(type) < paletteItem.limit;
}

export function setArmedBuildComponent(type) {
  if (type && !canPlaceComponent(type)) return false;
  buildState.armedType = buildState.armedType === type ? null : type;
  const viewName = buildState.viewMode === "2d" ? "2D schematic" : "3D workspace";
  buildState.sim.message = buildState.armedType
    ? `${TYPE_LABELS[buildState.armedType] || buildState.armedType} ready. Tap the ${viewName} to place it.`
    : "Placement cancelled.";
  return true;
}

export function clearArmedBuildComponent() {
  buildState.armedType = null;
}

export function terminalRef(compId, termId) {
  return `${compId}:${termId}`;
}

export function parseTerminalRef(ref) {
  const [compId, termId] = String(ref).split(":");
  return { compId, termId };
}

export function snapshotBuildState() {
  return clone({
    activityIndex: buildState.activityIndex,
    components: buildState.components,
    wires: buildState.wires,
    selectedId: buildState.selectedId,
    viewMode: buildState.viewMode,
    interactionMode: buildState.interactionMode,
  });
}

export function persistBuildState() {
  try {
    const store = readBuildSave();
    store.builds[String(buildState.activityIndex)] = snapshotBuildState();
    writeBuildSave(store);
  } catch (_) {}
}

export function clearSavedBuildState(activityIndex = buildState.activityIndex) {
  try {
    const store = readBuildSave();
    delete store.builds[String(activityIndex)];
    writeBuildSave(store);
  } catch (_) {}
}

function buildWirePairKey(wire) {
  const from = `${wire.from.compId}:${wire.from.termId}`;
  const to = `${wire.to.compId}:${wire.to.termId}`;
  return [from, to].sort().join("|");
}

function terminalPair(compA, termA, compB, termB) {
  return {
    key: [`${compA.id}:${termA}`, `${compB.id}:${termB}`].sort().join("|"),
    from: { compId: compA.id, termId: termA },
    to: { compId: compB.id, termId: termB },
  };
}

function hasTerminals(comp, ids) {
  return comp && ids.every((id) => comp.terminals?.some((term) => term.id === id));
}

function repairLegacySeriesWiring(components, wires) {
  if (!Array.isArray(wires) || wires.length !== 4) return null;
  const battery = components.find((comp) => comp.type === "bat");
  const toggle = components.find((comp) => comp.type === "sw");
  const lamps = components.filter((comp) => comp.type === "lamp");
  if (!battery || !toggle || lamps.length !== 2) return null;
  if (!hasTerminals(battery, ["p", "n"]) || !hasTerminals(toggle, ["a", "b"])) return null;
  if (!lamps.every((lamp) => hasTerminals(lamp, ["a", "b"]))) return null;
  const lamp1 = lamps.find((lamp) => /\blamp\s*1\b/i.test(lamp.name)) || lamps[0];
  const lamp2 = lamps.find((lamp) => lamp !== lamp1 && /\blamp\s*2\b/i.test(lamp.name))
    || lamps.find((lamp) => lamp !== lamp1);
  if (!lamp1 || !lamp2) return null;

  const legacyPatterns = [
    [
      terminalPair(toggle, "b", battery, "p"),
      terminalPair(toggle, "b", lamp1, "b"),
      terminalPair(battery, "p", lamp2, "a"),
      terminalPair(lamp1, "b", lamp2, "a"),
    ],
    [
      terminalPair(battery, "n", toggle, "a"),
      terminalPair(toggle, "b", lamp2, "b"),
      terminalPair(lamp2, "a", lamp1, "b"),
      terminalPair(lamp1, "a", battery, "p"),
    ],
  ];
  const actualKeys = new Set(wires.map(buildWirePairKey));
  const matchesLegacyPattern = legacyPatterns.some((pairs) => (
    pairs.every((pair) => actualKeys.has(pair.key))
  ));
  if (actualKeys.size !== 4 || !matchesLegacyPattern) return null;

  const correctPairs = [
    terminalPair(battery, "p", lamp2, "b"),
    terminalPair(lamp2, "a", lamp1, "b"),
    terminalPair(lamp1, "a", toggle, "a"),
    terminalPair(toggle, "b", battery, "n"),
  ];
  return correctPairs.map((pair, index) => ({
    id: wires[index]?.id || uid("wire"),
    from: pair.from,
    to: pair.to,
  }));
}

export function restoreSavedBuildState(activityIndex) {
  try {
    const store = readBuildSave();
    const data = store.builds[String(activityIndex)];
    if (!data) return false;
    const next = createEmptyBuildState(activityIndex);
    next.components = Array.isArray(data.components) ? data.components : [];
    const savedWires = Array.isArray(data.wires) ? data.wires : [];
    const repairedWires = repairLegacySeriesWiring(next.components, savedWires);
    next.wires = repairedWires || withoutSelfConnectedBuildWires(savedWires);
    next.selectedId = data.selectedId || null;
    next.viewMode = data.viewMode === "2d" ? "2d" : "3d";
    next.interactionMode = data.interactionMode === "interact" ? "interact" : "view";
    next.sim.message = repairedWires
      ? "Saved series wiring corrected to one loop."
      : next.wires.length === savedWires.length
        ? "Saved build loaded for this activity."
        : "Loaded build with self-connected wires removed.";
    Object.keys(buildState).forEach((key) => delete buildState[key]);
    Object.assign(buildState, next);
    return true;
  } catch (_) {
    return false;
  }
}

export function pushBuildHistory() {
  buildState.history.undo.push(snapshotBuildState());
  if (buildState.history.undo.length > 60) buildState.history.undo.shift();
  buildState.history.redo = [];
}

export function restoreBuildSnapshot(snapshot) {
  buildState.components = clone(snapshot.components);
  buildState.wires = withoutSelfConnectedBuildWires(clone(snapshot.wires));
  buildState.selectedId = snapshot.selectedId;
  buildState.viewMode = snapshot.viewMode;
  buildState.interactionMode = snapshot.interactionMode || "view";
  buildState.sim.running = false;
  buildState.sim.status = "idle";
}

export function undoBuild() {
  const snapshot = buildState.history.undo.pop();
  if (!snapshot) return false;
  buildState.history.redo.push(snapshotBuildState());
  restoreBuildSnapshot(snapshot);
  return true;
}

export function redoBuild() {
  const snapshot = buildState.history.redo.pop();
  if (!snapshot) return false;
  buildState.history.undo.push(snapshotBuildState());
  restoreBuildSnapshot(snapshot);
  return true;
}

function invalidateSimulation() {
  buildState.sim.running = false;
  buildState.sim.status = "idle";
  buildState.components.forEach((comp) => {
    if (comp.state) comp.state.lit = false;
  });
}

export function placeBuildComponent(type, position) {
  if (!canPlaceComponent(type)) return null;
  pushBuildHistory();
  invalidateSimulation();
  const component = createBuildComponent(type, position);
  if (!component) return null;
  buildState.components.push(component);
  buildState.selectedId = null;
  buildState.armedType = null;
  buildState.sim.message = `${component.name} placed. Drag to move it, or select it to edit properties.`;
  return component;
}

export function moveBuildComponent(id, position) {
  const component = buildState.components.find((item) => item.id === id);
  if (!component) return false;
  const has3D = Number.isFinite(position.x) && Number.isFinite(position.y);
  const has2D = Number.isFinite(position.x2d) && Number.isFinite(position.y2d);
  if (has3D) Object.assign(component, mapBuild3DTo2D(position.x, position.y));
  if (has2D) Object.assign(component, mapBuild2DTo3D(position.x2d, position.y2d));
  if (Number.isFinite(position.x) && !Number.isFinite(position.y)) component.x = clamp(position.x, BUILD_3D_BOUNDS.minX, BUILD_3D_BOUNDS.maxX);
  if (Number.isFinite(position.y) && !Number.isFinite(position.x)) component.y = clamp(position.y, BUILD_3D_BOUNDS.minY, BUILD_3D_BOUNDS.maxY);
  if (Number.isFinite(position.x2d) && !Number.isFinite(position.y2d)) component.x2d = clamp(position.x2d, BUILD_2D_BOUNDS.minX, BUILD_2D_BOUNDS.maxX);
  if (Number.isFinite(position.y2d) && !Number.isFinite(position.x2d)) component.y2d = clamp(position.y2d, BUILD_2D_BOUNDS.minY, BUILD_2D_BOUNDS.maxY);
  invalidateSimulation();
  return true;
}

export function rotateBuildComponent(id, delta = Math.PI / 2) {
  const component = buildState.components.find((item) => item.id === id);
  if (!component) return false;
  pushBuildHistory();
  component.rotation = (component.rotation + delta + Math.PI * 2) % (Math.PI * 2);
  invalidateSimulation();
  buildState.sim.message = `${component.name} rotated.`;
  return true;
}

export function deleteSelectedBuildComponent() {
  const id = buildState.selectedId;
  const index = buildState.components.findIndex((item) => item.id === id);
  if (index < 0) return false;
  pushBuildHistory();
  const [removed] = buildState.components.splice(index, 1);
  buildState.wires = buildState.wires.filter(
    (wire) => wire.from.compId !== id && wire.to.compId !== id,
  );
  buildState.selectedId = null;
  invalidateSimulation();
  buildState.sim.message = `${removed.name} removed.`;
  return true;
}

export function addBuildWire(from, to) {
  if (!from?.compId || !from?.termId || !to?.compId || !to?.termId) return null;
  if (from.compId === to.compId) {
    if (from.termId !== to.termId) {
      buildState.sim.message = "Connect terminals on different components.";
    }
    return null;
  }
  const exists = buildState.wires.some(
    (wire) =>
      (wire.from.compId === from.compId &&
        wire.from.termId === from.termId &&
        wire.to.compId === to.compId &&
        wire.to.termId === to.termId) ||
      (wire.from.compId === to.compId &&
        wire.from.termId === to.termId &&
        wire.to.compId === from.compId &&
        wire.to.termId === from.termId),
  );
  if (exists) return null;
  pushBuildHistory();
  invalidateSimulation();
  const wire = { id: uid("wire"), from: { ...from }, to: { ...to } };
  buildState.wires.push(wire);
  buildState.sim.message = "Wire connected.";
  return wire;
}

function withoutSelfConnectedBuildWires(wires) {
  return wires.filter(
    (wire) =>
      !wire?.from?.compId ||
      !wire?.to?.compId ||
      wire.from.compId !== wire.to.compId,
  );
}

export function removeBuildWire(wireId) {
  const index = buildState.wires.findIndex((wire) => wire.id === wireId);
  if (index < 0) return false;
  pushBuildHistory();
  invalidateSimulation();
  buildState.wires.splice(index, 1);
  buildState.sim.message = "Wire removed.";
  return true;
}

function buildConnectivity(options = {}) {
  const { includeLampsAsConductors = false } = options;
  const parent = new Map();
  const find = (key) => {
    if (!parent.has(key)) parent.set(key, key);
    if (parent.get(key) === key) return key;
    const root = find(parent.get(key));
    parent.set(key, root);
    return root;
  };
  const join = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  buildState.wires.forEach((wire) => {
    join(terminalRef(wire.from.compId, wire.from.termId), terminalRef(wire.to.compId, wire.to.termId));
  });
  buildState.components.forEach((comp) => {
    const t = (id) => terminalRef(comp.id, id);
    if (comp.type === "sw" || comp.type === "brk") {
      if (comp.state?.on) {
        const a = comp.terminals[0]?.id;
        const b = comp.terminals[1]?.id;
        if (a && b) join(t(a), t(b));
      }
    } else if (comp.type === "sw3") {
      const com = comp.terminals.find((term) => term.label === "COM")?.id;
      const target = comp.state?.position === "B" ? "B" : "A";
      const other = comp.terminals.find((term) => term.label === target)?.id;
      if (com && other) join(t(com), t(other));
    } else if (includeLampsAsConductors && comp.type === "lamp") {
      const a = comp.terminals[0]?.id;
      const b = comp.terminals[1]?.id;
      if (a && b) join(t(a), t(b));
    }
  });
  return find;
}

export function simulateBuildCircuit() {
  const comps = buildState.components;
  comps.forEach((c) => {
    if (c.type === "lamp") {
      c.state.lit = false;
      c.state.bypassed = false;
    }
  });

  const missing = getBuildPalette(buildState.activityIndex)
    .filter((item) => countPlacedComponents(item.type) < item.limit)
    .map((item) => `${item.label} (${countPlacedComponents(item.type)}/${item.limit})`);
  if (missing.length) return { status: "incomplete", message: `Missing components: ${missing.join(", ")}.` };

  const sources = comps.filter((c) => c.type === "bat" || c.type === "src");
  const lamps = comps.filter((c) => c.type === "lamp");
  if (!sources.length) return { status: "no-source", message: "Add a power source to simulate." };
  if (!lamps.length) return { status: "no-load", message: "Add a lamp to simulate." };

  const source = sources[0];
  const pos = source.terminals.find((t) => ["+", "L", "IN"].includes(t.label))?.id || source.terminals[0]?.id;
  const neg = source.terminals.find((t) => ["−", "N", "OUT"].includes(t.label))?.id || source.terminals[1]?.id;
  if (!pos || !neg) return { status: "invalid", message: "Source terminals are missing." };

  const findNoLoad = buildConnectivity({ includeLampsAsConductors: false });
  const pRef = findNoLoad(terminalRef(source.id, pos));
  const nRef = findNoLoad(terminalRef(source.id, neg));
  if (pRef === nRef) return { status: "short", message: "Short circuit detected. Remove a wire or open a switch." };

  const bypassedLamps = lamps.filter((lamp) => {
    const a = lamp.terminals[0]?.id;
    const b = lamp.terminals[1]?.id;
    if (!a || !b) return false;
    const bypassed = findNoLoad(terminalRef(lamp.id, a)) === findNoLoad(terminalRef(lamp.id, b));
    lamp.state.bypassed = bypassed;
    return bypassed;
  });

  const findWithLoads = buildConnectivity({ includeLampsAsConductors: true });
  const pRefLoad = findWithLoads(terminalRef(source.id, pos));
  const nRefLoad = findWithLoads(terminalRef(source.id, neg));
  const loadPathExists = pRefLoad === nRefLoad;

  const litLamps = lamps.filter((lamp) => {
    if (lamp.state.bypassed) return false;
    const a = lamp.terminals[0]?.id;
    const b = lamp.terminals[1]?.id;
    if (!a || !b) return false;
    const ar = findWithLoads(terminalRef(lamp.id, a));
    const br = findWithLoads(terminalRef(lamp.id, b));
    const lit = loadPathExists && ((ar === pRefLoad && br === nRefLoad) || (ar === nRefLoad && br === pRefLoad));
    lamp.state.lit = lit;
    return lit;
  });

  if (bypassedLamps.length > 0) {
    return { status: "bypassed", message: `${bypassedLamps.length} lamp(s) bypassed by a wire. Remove the bypass wire.` };
  }
  if (litLamps.length === lamps.length) {
    buildState.sim.running = true;
    return { status: "ok", message: "Circuit simulated: all lamps are lit. Toggle controls to test behavior." };
  }
  if (litLamps.length > 0) return { status: "partial", message: `Circuit simulated: ${litLamps.length} of ${lamps.length} lamps lit.` };
  if (!loadPathExists) return { status: "open", message: "Circuit is open or incomplete. Check connections and switches." };
  return { status: "open", message: "Power reaches the circuit, but lamps are not in a complete load path." };
}

export function toggleBuildComponent(id) {
  const comp = buildState.components.find((item) => item.id === id);
  if (!comp) return false;
  if (!["sw", "brk", "sw3"].includes(comp.type)) return false;
  pushBuildHistory();
  invalidateSimulation();
  buildState.selectedId = null;
  if (comp.type === "sw3") comp.state.position = comp.state.position === "B" ? "A" : "B";
  else comp.state.on = !comp.state.on;
  buildState.sim.message = `${comp.name} toggled.`;
  return true;
}
