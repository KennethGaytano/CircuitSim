import { $ } from "../../core/dom.js";
import {
  addBuildWire,
  buildComponentTemplate,
  buildState,
  clearArmedBuildComponent,
  deleteSelectedBuildComponent,
  moveBuildComponent,
  placeBuildComponent,
  pushBuildHistory,
  removeBuildWire,
  toggleBuildComponent,
} from "../../core/buildModel.js";
import { renderBuilder } from "./ui.js";

let T = null;
let scene = null;
let camera = null;
let renderer = null;
let root = null;
let raycaster = null;
let ground = null;
let frame = 0;
let canvas = null;
let dragging = null;
let wiring = null;
let hoverGhost = null;
let ghostType = null;
let cameraDrag = null;
let needsRender = true;

const cameraState = { theta: Math.PI / 2, phi: 0.82, radius: 420 };
const MIN_ZOOM = 220;
const MAX_ZOOM = 900;
const touchPointers = new Map();
let pinchStartDistance = 0;
let pinchStartRadius = cameraState.radius;

const componentMeshes = new Map();
const renderedSwitchStates = new Map();
const switchAnimations = [];
const terminalMeshes = [];
const wireMeshes = [];
const SWITCH_ANIMATION_MS = 260;
let previewWire = null;
let hoveredWireId = null;

function emitChange() {
  document.dispatchEvent(new CustomEvent("buildmodelchange"));
}

function ensureThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js").then((mod) => {
    window.THREE = mod;
    return mod;
  });
}

function makeMaterial(color, options = {}) {
  return new T.MeshStandardMaterial({
    color,
    roughness: 0.38,
    metalness: 0.22,
    ...options,
  });
}

function isToggleComponent(comp) {
  return ["sw", "sw3", "brk"].includes(comp.type);
}

function switchIsOn(comp) {
  return comp.type === "sw3" ? comp.state?.position === "B" : !!comp.state?.on;
}

function switchAngle(comp, isOn) {
  if (comp.type === "brk") return isOn ? -0.28 : 0.28;
  return isOn ? 0.2 : -0.2;
}

function addSwitchMotion(object, property, axis, from, to) {
  if (from === to) return;
  switchAnimations.push({ object, property, axis, from, to, start: null });
}

function updateSwitchAnimations(time) {
  if (!switchAnimations.length) return false;
  let animating = false;
  switchAnimations.forEach((motion) => {
    if (motion.start === null) motion.start = time;
    const progress = Math.min((time - motion.start) / SWITCH_ANIMATION_MS, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    motion.object[motion.property][motion.axis] = motion.from + (motion.to - motion.from) * eased;
    if (progress < 1) animating = true;
  });
  if (!animating) switchAnimations.length = 0;
  return animating;
}

function addBox(group, size, position, color, options = {}) {
  const mesh = new T.Mesh(new T.BoxGeometry(...size), makeMaterial(color, options));
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addCylinder(group, rt, rb, h, position, color, options = {}) {
  const mesh = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 24), makeMaterial(color, options));
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addLabel(group, text, position, size) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 128, 64);
  ctx.fillStyle = "#dfeaf5";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 64, 32);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const label = new T.Mesh(new T.PlaneGeometry(size[0], size[1]), new T.MeshBasicMaterial({ map: texture, transparent: true }));
  label.position.set(...position);
  label.rotation.x = -Math.PI / 2;
  label.raycast = () => {};
  group.add(label);
}

function addTerminal(group, terminal, compId, preview = false) {
  const x = terminal.side === "l" ? -34 : 34;
  const y = terminal.dy * 0.5;
  const z = 15;
    addCylinder(group, 3.2, 3.2, 2.6, [x, y, z - 1], "#29394c", { roughness: 0.35, metalness: 0.5 });
  const color = terminal.color || "#f3bd55";
  const sphere = new T.Mesh(new T.SphereGeometry(3.1, 18, 14), makeMaterial(color, { metalness: 0.72, roughness: 0.2 }));
  sphere.position.set(x, y, z + 2.5);
  sphere.userData.terminal = { compId, termId: terminal.id };
  sphere.castShadow = true;
  group.add(sphere);
  if (preview) return;
  terminalMeshes.push(sphere);

  const hit = new T.Mesh(new T.SphereGeometry(6.5, 10, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  hit.position.copy(sphere.position);
  hit.userData.terminal = { compId, termId: terminal.id };
  group.add(hit);
  terminalMeshes.push(hit);
}

function createComponentMesh(comp, previousSwitchState, preview = false) {
  const group = new T.Group();
  if (!preview) group.userData.componentId = comp.id;
  group.position.set(comp.x, comp.y, 0);
  group.rotation.z = comp.rotation || 0;

  addBox(group, [88, 50, 10], [0, 0, 5], "#102b4b", { roughness: 0.48, metalness: 0.42 });
  addBox(group, [88, 44, 4], [0, 0, 12], "#0c1a2c");

  if (comp.type === "bat") {
    addBox(group, [33, 17, 12], [0, 0, 20], "#d9e3f1", { roughness: 0.3, metalness: 0.28 });
    addBox(group, [21, 8, 2], [0, 1, 27], "#0a1830", { emissive: "#003d5e", emissiveIntensity: 0.4 });
    addLabel(group, "9V", [0, 1, 29], [14, 4]);
  } else if (comp.type === "src") {
    addBox(group, [41, 23, 17], [0, 0, 22], "#d8e1ee", { roughness: 0.32, metalness: 0.24 });
    addBox(group, [25, 10, 2], [0, 2, 31], "#06142b", { emissive: "#005577", emissiveIntensity: 0.5 });
    addLabel(group, "5.0 V", [0, 2, 33], [17, 4]);
    addCylinder(group, 3, 3, 2, [-10, -7, 32], "#ef594a", { metalness: 0.7 });
    addCylinder(group, 3, 3, 2, [10, -7, 32], "#1d2735", { metalness: 0.7 });
  } else if (comp.type === "sw" || comp.type === "sw3") {
    const active = switchIsOn(comp);
    const startActive = typeof previousSwitchState === "boolean" ? previousSwitchState : active;
    const h = comp.type === "sw3" ? 28 : 15;
    addBox(group, [33, h, 7], [0, 0, 16], "#cbd8e8", { roughness: 0.3, metalness: 0.3 });
    const rocker = addBox(group, [17, comp.type === "sw3" ? 15 : 10, 6], [0, 0, 22], "#101a2a", { roughness: 0.28, metalness: 0.52 });
    rocker.rotation.y = switchAngle(comp, startActive);
    addSwitchMotion(rocker, "rotation", "y", switchAngle(comp, startActive), switchAngle(comp, active));
    const indicator = addBox(group, [12, 2, 1], [0, active ? -2.5 : 2.5, 25], "#f1b740", { metalness: 0.7, roughness: 0.24 });
    indicator.position.y = startActive ? -2.5 : 2.5;
    addSwitchMotion(indicator, "position", "y", startActive ? -2.5 : 2.5, active ? -2.5 : 2.5);
  } else if (comp.type === "brk") {
    const active = switchIsOn(comp);
    const startActive = typeof previousSwitchState === "boolean" ? previousSwitchState : active;
    addBox(group, [34, 18, 10], [0, 0, 18], "#dbe4ef", { roughness: 0.32, metalness: 0.28 });
    const lever = addBox(group, [9, 6, 10], [0, 0, 27], "#15243a", { roughness: 0.3, metalness: 0.42 });
    lever.rotation.y = switchAngle(comp, startActive);
    addSwitchMotion(lever, "rotation", "y", switchAngle(comp, startActive), switchAngle(comp, active));
    addBox(group, [7, 2.5, 1], [0, 0, 33], active ? "#4cd2a4" : "#ff9d24", { emissive: active ? "#164b39" : "#502600", emissiveIntensity: 0.4 });
  } else if (comp.type === "lamp") {
    const isLit = !!comp.state?.lit && !!buildState.sim?.running;
    addCylinder(group, 9, 9.5, 6, [0, 0, 16], "#c9d6e5", { roughness: 0.28, metalness: 0.34 });
    addCylinder(group, 6, 7.5, 3, [0, 0, 20], "#d9a53b", { metalness: 0.78, roughness: 0.24 });
    addCylinder(group, 3.5, 3.5, 5, [0, 0, 24], "#9aa9bb", { metalness: 0.54, roughness: 0.28 });
    const bulb = new T.Mesh(new T.SphereGeometry(6, 22, 16), makeMaterial(isLit ? "#ffe39b" : "#66758a", {
      roughness: 0.14, metalness: 0.04, emissive: isLit ? "#ffae25" : "#101a2a", emissiveIntensity: isLit ? 1.5 : 0.08, transparent: true, opacity: 0.94,
    }));
    bulb.position.set(0, 0, 30);
    bulb.castShadow = true;
    group.add(bulb);
    if (isLit) {
      const glow = new T.PointLight(0xffb83f, 8, 50);
      glow.position.set(0, 0, 30);
      group.add(glow);
    }
  } else if (comp.type === "out") {
    addBox(group, [38, 22, 7], [0, 0, 16], "#e0e6ef", { roughness: 0.32, metalness: 0.2 });
    [-1, 1].forEach((side) => {
      addCylinder(group, 1.6, 1.6, 1, [side * 4.5, 1.5, 20], "#06101e");
      addCylinder(group, 1.6, 1.6, 1, [side * 4.5, -2.5, 20], "#06101e");
    });
  }

  comp.terminals.forEach((terminal) => addTerminal(group, terminal, comp.id, preview));

  return group;
}

function setComponentHighlighted(mesh, highlighted) {
  mesh.traverse((obj) => {
    const material = obj.material;
    if (!material || Array.isArray(material) || !material.isMeshStandardMaterial) return;
    if (highlighted) {
      if (!material.userData.normalEmissive) {
        material.userData.normalEmissive = {
          color: material.emissive.clone(),
          intensity: material.emissiveIntensity,
        };
      }
      material.emissive.set("#008ca3");
      material.emissiveIntensity = Math.max(material.emissiveIntensity, 0.35);
    } else if (material.userData.normalEmissive) {
      material.emissive.copy(material.userData.normalEmissive.color);
      material.emissiveIntensity = material.userData.normalEmissive.intensity;
      delete material.userData.normalEmissive;
    }
  });
}

function setWireHighlighted(mesh, highlighted) {
  const material = mesh.material;
  if (!material?.isMeshStandardMaterial) return;
  if (highlighted) {
    material.userData.normalAppearance = {
      color: material.color.clone(),
      emissive: material.emissive.clone(),
      emissiveIntensity: material.emissiveIntensity,
    };
    material.color.set("#ff8f8f");
    material.emissive.set("#ff5252");
    material.emissiveIntensity = 1.1;
    return;
  }
  const normalAppearance = material.userData.normalAppearance;
  if (!normalAppearance) return;
  material.color.copy(normalAppearance.color);
  material.emissive.copy(normalAppearance.emissive);
  material.emissiveIntensity = normalAppearance.emissiveIntensity;
  delete material.userData.normalAppearance;
}

function setHoveredWire(wireId) {
  if (hoveredWireId === wireId) return;
  const previous = wireMeshes.find((mesh) => mesh.userData.wireId === hoveredWireId);
  if (previous) setWireHighlighted(previous, false);
  hoveredWireId = wireId;
  const current = wireMeshes.find((mesh) => mesh.userData.wireId === hoveredWireId);
  if (current) setWireHighlighted(current, true);
  if (canvas) {
    canvas.style.cursor = hoveredWireId && buildState.interactionMode === "interact" ? "pointer" : "";
  }
  requestRender();
}

function clearWireMeshes() {
  setHoveredWire(null);
  wireMeshes.forEach((mesh) => {
    root.remove(mesh);
    mesh.geometry?.dispose();
    mesh.material?.dispose?.();
  });
  wireMeshes.length = 0;
  if (previewWire) {
    root.remove(previewWire);
    previewWire.geometry?.dispose();
    previewWire.material?.dispose?.();
    previewWire = null;
  }
}

function terminalWorldPos(compId, termId) {
  const mesh = componentMeshes.get(compId);
  if (!mesh) return null;
  let found = null;
  mesh.traverse((obj) => {
    if (obj.userData?.terminal?.compId === compId && obj.userData?.terminal?.termId === termId && !found && obj.geometry?.type === "SphereGeometry") {
      found = obj;
    }
  });
  if (!found) return null;
  return found.getWorldPosition(new T.Vector3());
}

function buildWireCurve(start, end) {
  const mid = start.clone().lerp(end, 0.5);
  mid.z += 18 + start.distanceTo(end) * 0.08;
  return new T.QuadraticBezierCurve3(start.clone(), mid, end.clone());
}

function rebuildWireMeshes() {
  clearWireMeshes();
  buildState.wires.forEach((wire) => {
    const start = terminalWorldPos(wire.from.compId, wire.from.termId);
    const end = terminalWorldPos(wire.to.compId, wire.to.termId);
    if (!start || !end) return;
    const curve = buildWireCurve(start, end);
    const mesh = new T.Mesh(new T.TubeGeometry(curve, 20, 0.9, 8, false), makeMaterial("#6ddcff", { emissive: "#00a9d2", emissiveIntensity: 0.45, roughness: 0.24 }));
    mesh.userData.wireId = wire.id;
    root.add(mesh);
    wireMeshes.push(mesh);
  });
  requestRender();
}

function rebuildComponentMeshes() {
  if (!root) return;
  const previousSwitchStates = new Map(renderedSwitchStates);
  switchAnimations.length = 0;
  [...componentMeshes.values()].forEach((mesh) => {
    root.remove(mesh);
    mesh.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  });
  componentMeshes.clear();
  renderedSwitchStates.clear();
  terminalMeshes.length = 0;
  buildState.components.forEach((comp) => {
    const mesh = createComponentMesh(comp, previousSwitchStates.get(comp.id));
    setComponentHighlighted(mesh, comp.id === buildState.selectedId);
    componentMeshes.set(comp.id, mesh);
    root.add(mesh);
    renderedSwitchStates.set(comp.id, isToggleComponent(comp) ? switchIsOn(comp) : null);
  });
  rebuildWireMeshes();
  requestRender();
}

function setSelection(id) {
  buildState.selectedId = id;
  componentMeshes.forEach((mesh, compId) => {
    setComponentHighlighted(mesh, compId === id);
  });
  requestRender();
  emitChange();
}

function disposeHoverGhost() {
  if (!hoverGhost) return;
  root.remove(hoverGhost);
  hoverGhost.traverse((obj) => {
    obj.geometry?.dispose();
    if (Array.isArray(obj.material)) {
      obj.material.forEach((material) => {
        material.map?.dispose();
        material.dispose();
      });
    } else {
      obj.material?.map?.dispose();
      obj.material?.dispose?.();
    }
  });
  hoverGhost = null;
  ghostType = null;
}

function ensureHoverGhost(type) {
  if (!type) return;
  if (hoverGhost && ghostType === type) return;
  disposeHoverGhost();
  const template = buildComponentTemplate(type);
  if (!template) return;
  const preview = {
    id: "preview",
    type,
    name: template.name,
    terminals: template.terminals,
    rotation: 0,
    state: { on: false, position: "A", lit: false },
  };
  hoverGhost = createComponentMesh(preview, undefined, true);
  hoverGhost.traverse((obj) => {
    obj.castShadow = false;
    obj.receiveShadow = false;
    if (Array.isArray(obj.material)) {
      obj.material.forEach((material) => {
        material.transparent = true;
        material.opacity = 0.55;
        material.depthWrite = false;
      });
    } else if (obj.material) {
      obj.material.transparent = true;
      obj.material.opacity = 0.55;
      obj.material.depthWrite = false;
    }
  });
  ghostType = type;
  root.add(hoverGhost);
}

function hideHoverGhost() {
  if (!hoverGhost) return;
  hoverGhost.visible = false;
  requestRender();
}

function pointerToNdc(event) {
  const rect = canvas.getBoundingClientRect();
  return new T.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
}

function intersectObjects(event, objects) {
  raycaster.setFromCamera(pointerToNdc(event), camera);
  return raycaster.intersectObjects(objects, true);
}

function groundPoint(event) {
  raycaster.setFromCamera(pointerToNdc(event), camera);
  const point = new T.Vector3();
  return raycaster.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), 0), point);
}

function wireDragPoint(event, start) {
  raycaster.setFromCamera(pointerToNdc(event), camera);
  const point = new T.Vector3();
  const plane = new T.Plane(new T.Vector3(0, 0, 1), -start.z);
  return raycaster.ray.intersectPlane(plane, point);
}

function getComponentFromHit(hit) {
  let obj = hit.object;
  while (obj && !obj.userData.componentId) obj = obj.parent;
  return obj ? obj.userData.componentId : null;
}

function requestRender() {
  needsRender = true;
}

function renderLoop() {
  frame = requestAnimationFrame(renderLoop);
  if (!renderer || !scene || !camera) return;
  const animating = updateSwitchAnimations(performance.now());
  if (!needsRender && !animating) return;
  needsRender = false;
  renderer.render(scene, camera);
}

function setupLights() {
  scene.add(new T.AmbientLight(0xc8e3ff, 1.4));
  const key = new T.DirectionalLight(0x9beaff, 2.1);
  key.position.set(-120, -160, 220);
  key.castShadow = true;
  scene.add(key);
  const warm = new T.DirectionalLight(0xffb84a, 1.2);
  warm.position.set(140, 80, 180);
  scene.add(warm);
}

function applyCamera() {
  if (!camera) return;
  const { theta, phi, radius } = cameraState;
  const sinPhi = Math.sin(phi);
  camera.position.set(radius * sinPhi * Math.cos(theta), radius * sinPhi * Math.sin(theta), radius * Math.cos(phi));
  camera.up.set(0, 0, 1);
  camera.lookAt(0, 0, 0);
}

function setupScene() {
  scene = new T.Scene();
  scene.background = new T.Color("#071426");
  camera = new T.PerspectiveCamera(42, 1, 1, 1500);
  applyCamera();

  root = new T.Group();
  scene.add(root);

  const bench = new T.Mesh(new T.BoxGeometry(290, 235, 10), makeMaterial("#0a2d5a", { roughness: 0.28, metalness: 0.35 }));
  bench.position.z = -5;
  bench.receiveShadow = true;
  root.add(bench);

  const edge = new T.LineSegments(new T.EdgesGeometry(bench.geometry), new T.LineBasicMaterial({ color: 0x00cfff, transparent: true, opacity: 0.75 }));
  edge.position.copy(bench.position);
  root.add(edge);

  const workSurface = new T.Mesh(new T.PlaneGeometry(265, 210), new T.MeshBasicMaterial({ color: 0x0c3a6b, transparent: true, opacity: 0.42 }));
  workSurface.position.z = 0.05;
  root.add(workSurface);

  const grid = new T.GridHelper(210, 10, 0x00d4ff, 0x145a94);
  grid.rotation.x = Math.PI / 2;
  grid.position.z = 0.12;
  root.add(grid);

  ground = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshBasicMaterial({ visible: false }));
  root.add(ground);

  raycaster = new T.Raycaster();
  setupLights();
}

function onResize() {
  if (!renderer || !camera || !canvas) return;
  const host = canvas.parentElement;
  const rect = host.getBoundingClientRect();
  const width = Math.max(280, Math.floor(rect.width));
  const height = Math.max(320, Math.floor(rect.height));
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  requestRender();
}

function terminalAt(event) {
  const hits = intersectObjects(event, terminalMeshes);
  return hits.length ? hits[0].object.userData.terminal || null : null;
}

function wireAt(event) {
  const hits = intersectObjects(event, wireMeshes);
  return hits.length ? hits[0].object.userData.wireId || null : null;
}

function componentAt(event) {
  const hits = intersectObjects(event, [...componentMeshes.values()]);
  return hits.length ? getComponentFromHit(hits[0]) : null;
}

function setPreviewWire(start, end) {
  if (previewWire) {
    root.remove(previewWire);
    previewWire.geometry.dispose();
  }
  const curve = buildWireCurve(start, end);
  previewWire = new T.Mesh(new T.TubeGeometry(curve, 20, 0.7, 8, false), makeMaterial("#7ef9ff", { emissive: "#00d4ff", emissiveIntensity: 0.7, transparent: true, opacity: 0.8 }));
  root.add(previewWire);
  requestRender();
}

function clearPreviewWire() {
  if (!previewWire) return;
  root.remove(previewWire);
  previewWire.geometry.dispose();
  previewWire.material.dispose();
  previewWire = null;
  requestRender();
}

function onPointerDown(event) {
  if (!canvas || buildState.viewMode !== "3d" || event.button !== 0) return;
  if (event.pointerType === "touch") {
    touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    if (touchPointers.size === 2) {
      if (wiring) clearPreviewWire();
      cameraDrag = null;
      dragging = null;
      wiring = null;
      canvas.style.cursor = "";
      pinchStartDistance = touchDistance();
      pinchStartRadius = cameraState.radius;
      return;
    }
    if (touchPointers.size > 2) return;
  }
  setHoveredWire(null);
  if (buildState.armedType) {
    const type = buildState.armedType;
    clearArmedBuildComponent();
    hideHoverGhost();
    const point = groundPoint(event);
    if (point) {
      const x = Math.max(-110, Math.min(110, point.x));
      const y = Math.max(-90, Math.min(90, point.y));
      const placed = placeBuildComponent(type, { x, y });
      if (placed) {
        rebuildComponentMeshes();
        emitChange();
      }
    }
    return;
  }
  if (buildState.interactionMode !== "interact") {
    cameraDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    return;
  }

  const terminal = terminalAt(event);
  if (terminal) {
    wiring = { from: terminal, pointerId: event.pointerId };
    const start = terminalWorldPos(terminal.compId, terminal.termId);
    if (start) setPreviewWire(start, start.clone().add(new T.Vector3(0, 0, 1)));
    canvas.setPointerCapture(event.pointerId);
    return;
  }

  const wireId = wireAt(event);
  if (wireId) {
    if (removeBuildWire(wireId)) { rebuildWireMeshes(); emitChange(); }
    return;
  }

  const compId = componentAt(event);
  if (compId) {
    const comp = buildState.components.find((item) => item.id === compId);
    const point = groundPoint(event);
    if (!point || !comp) return;
    dragging = {
      id: compId,
      pointerId: event.pointerId,
      offsetX: comp.x - point.x,
      offsetY: comp.y - point.y,
      startX: comp.x,
      startY: comp.y,
      moved: false,
      canToggle: isToggleComponent(comp),
    };
    canvas.setPointerCapture(event.pointerId);
    return;
  }

  cameraDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
  setSelection(null);
}

function onPointerMove(event) {
  if (event.pointerType === "touch" && touchPointers.has(event.pointerId)) {
    touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinchStartDistance > 0 && touchPointers.size === 2) {
      const distance = touchDistance();
      if (distance > 0) {
        setCameraRadius((pinchStartRadius * pinchStartDistance) / distance);
      }
      return;
    }
  }
  if (buildState.armedType && !cameraDrag && !dragging && !wiring) {
    updateHoverGhost(event);
    return;
  }
  if (cameraDrag && cameraDrag.pointerId === event.pointerId) {
    const dx = event.clientX - cameraDrag.x;
    const dy = event.clientY - cameraDrag.y;
    cameraDrag.x = event.clientX;
    cameraDrag.y = event.clientY;
    const rect = canvas.getBoundingClientRect();
    const sensitivity = 3.2 / Math.max(rect.width, 1);
    cameraState.theta += dx * sensitivity;
    cameraState.phi = Math.max(0.2, Math.min(1.42, cameraState.phi + dy * sensitivity));
    applyCamera();
    requestRender();
    return;
  }
  if (wiring) {
    const start = terminalWorldPos(wiring.from.compId, wiring.from.termId);
    if (!start) return;
    const targetTerminal = terminalAt(event);
    const end = targetTerminal ? terminalWorldPos(targetTerminal.compId, targetTerminal.termId) : wireDragPoint(event, start);
    if (end) setPreviewWire(start, end);
    return;
  }
  if (!dragging) {
    setHoveredWire(wireAt(event));
    return;
  }
  const point = groundPoint(event);
  if (!point) return;
  const x = Math.max(-110, Math.min(110, point.x + dragging.offsetX));
  const y = Math.max(-90, Math.min(90, point.y + dragging.offsetY));
  if (!dragging.moved && Math.hypot(x - dragging.startX, y - dragging.startY) > 1) {
    pushBuildHistory();
    dragging.moved = true;
  }
  moveBuildComponent(dragging.id, { x, y });
  const mesh = componentMeshes.get(dragging.id);
  if (mesh) mesh.position.set(x, y, 0);
  rebuildWireMeshes();
  requestRender();
}

function onPointerUp(event) {
  removeTouchPointer(event);
  if (cameraDrag && cameraDrag.pointerId === event.pointerId) {
    cameraDrag = null;
    if (canvas?.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    return;
  }
  if (wiring && wiring.pointerId === event.pointerId) {
    const target = terminalAt(event);
    clearPreviewWire();
    if (target && (target.compId !== wiring.from.compId || target.termId !== wiring.from.termId)) {
      const wire = addBuildWire(wiring.from, target);
      if (wire) { rebuildWireMeshes(); emitChange(); }
      else renderBuilder();
    }
    wiring = null;
    if (canvas?.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    return;
  }
  if (!dragging) return;
  if (dragging.moved) {
    setSelection(dragging.id);
  } else if (dragging.canToggle && toggleBuildComponent(dragging.id)) {
    rebuildComponentMeshes();
    emitChange();
  } else if (!dragging.canToggle) {
    setSelection(dragging.id);
  }
  dragging = null;
  if (canvas?.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
}

function onPointerCancel(event) {
  removeTouchPointer(event);
  if (wiring?.pointerId === event.pointerId) {
    clearPreviewWire();
    wiring = null;
  }
  if (cameraDrag?.pointerId === event.pointerId) cameraDrag = null;
  if (dragging?.pointerId === event.pointerId) dragging = null;
  canvas.style.cursor = "";
}

function touchDistance() {
  const [first, second] = [...touchPointers.values()];
  return first && second
    ? Math.hypot(first.x - second.x, first.y - second.y)
    : 0;
}

function removeTouchPointer(event) {
  if (event.pointerType !== "touch") return;
  touchPointers.delete(event.pointerId);
  if (touchPointers.size < 2) pinchStartDistance = 0;
}

function setCameraRadius(radius) {
  cameraState.radius = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, radius));
  applyCamera();
  requestRender();
}

function updateHoverGhost(event, type = buildState.armedType) {
  if (!type) {
    hideHoverGhost();
    return;
  }
  ensureHoverGhost(type);
  if (!hoverGhost) return;
  const point = groundPoint(event);
  if (!point) {
    hideHoverGhost();
    return;
  }
  hoverGhost.visible = true;
  hoverGhost.position.x = Math.max(-110, Math.min(110, point.x));
  hoverGhost.position.y = Math.max(-90, Math.min(90, point.y));
  requestRender();
}

function onDrop(event) {
  event.preventDefault();
  hideHoverGhost();
  const type = document.body.dataset.buildDragType || event.dataTransfer?.getData("text/component-type");
  delete document.body.dataset.buildDragType;
  if (!type) return;
  const point = groundPoint(event);
  if (!point) return;
  const placed = placeBuildComponent(type, { x: point.x, y: point.y });
  if (placed) {
    rebuildComponentMeshes();
    emitChange();
  }
}

function onDragOver(event) {
  if (event.dataTransfer?.types.includes("text/component-type")) {
    event.preventDefault();
    const type = document.body.dataset.buildDragType || event.dataTransfer?.getData("text/component-type");
    updateHoverGhost(event, type);
  }
}

function onDragLeave(event) {
  if (event.relatedTarget && canvas?.contains(event.relatedTarget)) return;
  hideHoverGhost();
}

function onPointerLeave() {
  setHoveredWire(null);
}

function onWheel(event) {
  if (!canvas || buildState.viewMode !== "3d") return;
  event.preventDefault();
  setCameraRadius(cameraState.radius * (event.deltaY < 0 ? 0.9 : 1.1));
}

export async function initBuilderScene() {
  canvas = $("build3DCanvas");
  if (!canvas || renderer) return;
  T = await ensureThree();
  setupScene();
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  onResize();
  window.addEventListener("resize", onResize);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  canvas.addEventListener("lostpointercapture", removeTouchPointer);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("dragover", onDragOver);
  canvas.addEventListener("dragleave", onDragLeave);
  canvas.addEventListener("drop", onDrop);
  renderLoop();
  rebuildComponentMeshes();
}

export function syncBuilderScene() {
  if (!renderer) return;
  if (!buildState.armedType && !document.body.dataset.buildDragType) hideHoverGhost();
  rebuildComponentMeshes();
  onResize();
}

export function setBuilderInteractionMode(mode) {
  buildState.interactionMode = mode;
  if (canvas) {
    canvas.style.cursor = hoveredWireId && mode === "interact" ? "pointer" : "";
  }
}

export function getBuilderCanvas() {
  return canvas;
}

export function removeBuilderSelection() {
  if (deleteSelectedBuildComponent()) {
    rebuildComponentMeshes();
    emitChange();
  }
}
