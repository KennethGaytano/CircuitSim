import { ACTS } from "../../config/activities.js";
import { CX, THREE_CAMERA_HOME } from "../../config/constants.js";
import { $ } from "../../core/dom.js";
import { simState } from "../../core/state.js";
import { lit } from "../circuitLogic.js";
import { comp, pos } from "../geometry.js";
import { setupThreeControls } from "./controls.js";
import { setThreeMessage } from "./index.js";
import { threeState } from "./state.js";

export function terminalLabel(id) {
  const [componentId, terminalId] = id.split(".");
  const component = ACTS[simState.cur].comps.find(
    (item) => item.id === componentId,
  );
  const terminal = component.terms.find((item) => item.n === terminalId);
  return `${component.name} terminal ${terminal.lab}`;
}

export function setCameraPosition() {
  if (!threeState.camera) return;
  const { theta, phi, radius } = threeState.cameraState;
  const sinPhi = Math.sin(phi);
  threeState.camera.position.set(
    radius * sinPhi * Math.cos(theta),
    radius * sinPhi * Math.sin(theta),
    radius * Math.cos(phi),
  );
  threeState.camera.up.set(0, 0, 1);
  threeState.camera.lookAt(0, 0, 0);
  requestThreeDraw();
}

export function init3D() {
  const T = window.THREE;
  const canvas = $("threeCanvas");
  const stage = $("stage");
  if (!T || !canvas || !stage) {
    throw new Error("The 3D canvas or Three.js library is unavailable.");
  }

  const bounds = stage.getBoundingClientRect();
  if (!bounds.width || !bounds.height) {
    throw new Error("The 3D canvas does not have a visible size.");
  }

  threeState.scene = new T.Scene();
  threeState.scene.background = new T.Color("#071426");
  threeState.camera = new T.PerspectiveCamera(
    42,
    bounds.width / bounds.height,
    1,
    1800,
  );
  threeState.camera.up.set(0, 0, 1);
  threeState.model = new T.Group();
  threeState.scene.add(threeState.model);
  threeState.raycaster = new T.Raycaster();

  threeState.renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "low-power",
  });
  threeState.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  threeState.renderer.setSize(bounds.width, bounds.height, false);
  threeState.renderer.outputColorSpace = T.SRGBColorSpace;
  threeState.renderer.toneMapping = T.ACESFilmicToneMapping;
  threeState.renderer.toneMappingExposure = 1.1;
  threeState.renderer.shadowMap.enabled = true;
  threeState.renderer.shadowMap.type = T.PCFSoftShadowMap;

  threeState.scene.add(new T.AmbientLight(0xc8e3ff, 1.5));

  const keyLight = new T.DirectionalLight(0x9beaff, 2.2);
  keyLight.position.set(-180, -220, 360);
  keyLight.castShadow = true;
  threeState.scene.add(keyLight);

  const warmLight = new T.DirectionalLight(0xffb84a, 1.4);
  warmLight.position.set(180, 90, 260);
  threeState.scene.add(warmLight);

  const rimLight = new T.PointLight(0x00caff, 65, 520);
  rimLight.position.set(-10, 170, 140);
  threeState.scene.add(rimLight);

  threeState.cameraState = { ...THREE_CAMERA_HOME };
  setCameraPosition();
  setupThreeControls(canvas);

  if (window.ResizeObserver) {
    threeState.resizeObserver = new ResizeObserver(resize3D);
    threeState.resizeObserver.observe(stage);
  }
  window.addEventListener("resize", resize3D);
}

export function resize3D() {
  if (!threeState.camera || !threeState.renderer) return;
  const bounds = $("stage").getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  threeState.camera.aspect = bounds.width / bounds.height;
  threeState.camera.updateProjectionMatrix();
  threeState.renderer.setSize(bounds.width, bounds.height, false);
  requestThreeDraw();
}

export function requestThreeDraw() {
  if (!threeState.view3D || !threeState.renderer || threeState.renderFrame) return;
  threeState.renderFrame = requestAnimationFrame(() => {
    threeState.renderFrame = 0;
    if (threeState.view3D && threeState.renderer)
      threeState.renderer.render(threeState.scene, threeState.camera);
  });
}

export function material3D(color, options = {}) {
  return new window.THREE.MeshStandardMaterial({
    color,
    roughness: 0.38,
    metalness: 0.22,
    ...options,
  });
}

export function addBox3D(group, size, position, color, options = {}) {
  const T = window.THREE;
  const bevel = Math.min(1.25, Math.min(...size) * 0.08);
  const depth = Math.max(size[2] - bevel * 2, 0.1);
  const halfWidth = (size[0] - bevel * 2) / 2;
  const halfHeight = (size[1] - bevel * 2) / 2;
  const radius = Math.min(3, halfWidth * 0.3, halfHeight * 0.3);
  const shape = new T.Shape();
  shape.moveTo(-halfWidth + radius, -halfHeight);
  shape.lineTo(halfWidth - radius, -halfHeight);
  shape.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + radius);
  shape.lineTo(halfWidth, halfHeight - radius);
  shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - radius, halfHeight);
  shape.lineTo(-halfWidth + radius, halfHeight);
  shape.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - radius);
  shape.lineTo(-halfWidth, -halfHeight + radius);
  shape.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + radius, -halfHeight);
  const geometry = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geometry.translate(0, 0, -depth / 2);
  const mesh = new T.Mesh(geometry, material3D(color, options));
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function addCylinder3D(group, radiusTop, radiusBottom, height, position, color, options = {}) {
  const T = window.THREE;
  const mesh = new T.Mesh(
    new T.CylinderGeometry(radiusTop, radiusBottom, height, 24),
    material3D(color, options),
  );
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function addBoard3D() {
  const T = window.THREE;
  const shape = new T.Shape();
  const left = -106;
  const right = 106;
  const bottom = -180;
  const top = 180;
  const radius = 16;
  shape.moveTo(left + radius, bottom);
  shape.lineTo(right - radius, bottom);
  shape.quadraticCurveTo(right, bottom, right, bottom + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(left + radius, top);
  shape.quadraticCurveTo(left, top, left, top - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);

  const boardGeometry = new T.ExtrudeGeometry(shape, {
    depth: 12,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 2,
    bevelThickness: 2,
  });
  const board = new T.Mesh(
    boardGeometry,
    material3D("#092653", { roughness: 0.3, metalness: 0.45 }),
  );
  board.position.z = -16;
  board.receiveShadow = true;
  threeState.model.add(board);

  const edge = new T.LineSegments(
    new T.EdgesGeometry(boardGeometry),
    new T.LineBasicMaterial({ color: 0x00cfff, transparent: true, opacity: 0.72 }),
  );
  edge.position.copy(board.position);
  threeState.model.add(edge);

  const holes = [];
  for (let x = -88; x <= 88; x += 22) {
    for (let y = -154; y <= 154; y += 22) {
      holes.push([x, y, -2.8]);
    }
  }
  const holeGeometry = new T.CircleGeometry(2.2, 12);
  const holeMaterial = material3D("#020a16", { roughness: 0.72, metalness: 0.1 });
  const holeMeshes = new T.InstancedMesh(holeGeometry, holeMaterial, holes.length);
  const matrix = new T.Matrix4();
  holes.forEach(([x, y, z], index) => {
    matrix.makeTranslation(x, y, z);
    holeMeshes.setMatrixAt(index, matrix);
  });
  holeMeshes.instanceMatrix.needsUpdate = true;
  threeState.model.add(holeMeshes);
}

export function addTerminal3D(group, componentId, terminal, color) {
  const T = window.THREE;
  const x = terminal.s === "l" ? -80 : 80;
  const y = -terminal.dy;
  addCylinder3D(group, 5.5, 7, 7, [x, y, 16.5], "#29394c");
  addCylinder3D(group, 5.5, 5.5, 2, [x, y, 21], "#e1a735", {
    color: "#e1a735",
    metalness: 0.8,
    roughness: 0.22,
  });
  const terminalMesh = new window.THREE.Mesh(
    new window.THREE.SphereGeometry(4.5, 16, 12),
    material3D(color, { metalness: 0.72, roughness: 0.2 }),
  );
  terminalMesh.position.set(x, y, 23);
  terminalMesh.castShadow = true;
  group.add(terminalMesh);

  const hitArea = new T.Mesh(
    new T.SphereGeometry(10, 12, 8),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      colorWrite: false,
      depthWrite: false,
    }),
  );
  hitArea.position.copy(terminalMesh.position);
  hitArea.userData.terminalId = `${componentId}.${terminal.n}`;
  group.add(hitArea);
  threeState.terminalHitAreas.push(hitArea);
}

export function setThreeSwitchTransform(object, transform, axis, from, to, animate) {
  object[transform][axis] = animate ? from : to;
  if (animate && from !== to) {
    threeState.switchMotions.push({ object, transform, axis, from, to });
  }
}

export function createComponent3D(component, previousState) {
  const T = window.THREE;
  const group = new T.Group();
  const height = component.h || 50;
  const litNow = lit();
  group.position.set(0, 200 - component.y, 0);
  threeState.model.add(group);

  addBox3D(group, [176, height - 14, 10], [0, 0, 4], "#102b4b", {
    roughness: 0.48,
    metalness: 0.42,
  });
  addBox3D(group, [176, height - 21, 4], [0, 0, 11], "#0c1a2c");

  if (component.type === "bat") {
    addBox3D(group, [66, 34, 24], [0, 0, 24], "#d9e3f1", {
      roughness: 0.3,
      metalness: 0.28,
    });
    addBox3D(group, [42, 16, 2], [0, 2, 37], "#0a1830", {
      emissive: "#003d5e",
      emissiveIntensity: 0.4,
    });
  } else if (component.type === "src") {
    addBox3D(group, [82, 46, 34], [0, 0, 29], "#d8e1ee", {
      roughness: 0.32,
      metalness: 0.24,
    });
    addBox3D(group, [51, 20, 2], [0, 5, 47], "#06142b", {
      emissive: "#005577",
      emissiveIntensity: 0.5,
    });
    addCylinder3D(group, 6, 6, 3, [-20, -14, 48], "#ef594a", {
      metalness: 0.7,
    });
    addCylinder3D(group, 6, 6, 3, [20, -14, 48], "#1d2735", {
      metalness: 0.7,
    });
  } else if (component.type === "sw" || component.type === "sw3") {
    const active = Boolean(simState.state[component.id]);
    const previousActive = previousState
      ? Boolean(previousState[component.id])
      : active;
    const shouldAnimate =
      previousState !== null &&
      previousState !== undefined &&
      previousActive !== active;
    const switchHeight = component.type === "sw3" ? 56 : 30;
    addBox3D(
      group,
      [66, switchHeight, 13],
      [0, 0, 13],
      "#cbd8e8",
      { roughness: 0.3, metalness: 0.3 },
    );
    const rocker = addBox3D(
      group,
      [34, component.type === "sw3" ? 30 : 21, 12],
      [0, 0, 25],
      "#101a2a",
      { roughness: 0.28, metalness: 0.52 },
    );
    const targetRotation = active ? 0.2 : -0.2;
    const startRotation = previousActive ? 0.2 : -0.2;
    setThreeSwitchTransform(
      rocker,
      "rotation",
      "y",
      startRotation,
      targetRotation,
      shouldAnimate,
    );
    rocker.userData.toggleId = component.id;
    threeState.switchMeshes.push(rocker);
    const indicator = addBox3D(group, [24, 3, 1], [0, 0, 31], "#f1b740", {
      metalness: 0.7,
      roughness: 0.24,
    });
    const targetIndicatorY = active ? -5 : 5;
    const startIndicatorY = previousActive ? -5 : 5;
    setThreeSwitchTransform(
      indicator,
      "position",
      "y",
      startIndicatorY,
      targetIndicatorY,
      shouldAnimate,
    );
  } else if (component.type === "brk") {
    const active = Boolean(simState.state[component.id]);
    const previousActive = previousState
      ? Boolean(previousState[component.id])
      : active;
    const shouldAnimate =
      previousState !== null &&
      previousState !== undefined &&
      previousActive !== active;
    addBox3D(group, [68, 36, 20], [0, 0, 17], "#dbe4ef", {
      roughness: 0.32,
      metalness: 0.28,
    });
    const lever = addBox3D(group, [18, 12, 20], [0, 0, 34], "#15243a", {
      roughness: 0.3,
      metalness: 0.42,
    });
    const targetRotation = active ? -0.28 : 0.28;
    const startRotation = previousActive ? -0.28 : 0.28;
    setThreeSwitchTransform(
      lever,
      "rotation",
      "y",
      startRotation,
      targetRotation,
      shouldAnimate,
    );
    lever.userData.toggleId = component.id;
    threeState.switchMeshes.push(lever);
    addBox3D(group, [13, 5, 2], [0, 0, 45], active ? "#4cd2a4" : "#ff9d24", {
      emissive: active ? "#164b39" : "#502600",
    });
  } else if (component.type === "lamp") {
    addCylinder3D(group, 18, 19, 12, [0, 0, 14], "#c9d6e5", {
      roughness: 0.28,
      metalness: 0.34,
    });
    addCylinder3D(group, 12, 15, 5, [0, 0, 22.5], "#d9a53b", {
      metalness: 0.78,
      roughness: 0.24,
    });
    addCylinder3D(group, 7, 7, 9, [0, 0, 29], "#9aa9bb", {
      metalness: 0.54,
      roughness: 0.28,
    });
    const bulbColor = litNow ? "#ffe39b" : "#8497ab";
    const bulb = new T.Mesh(
      new T.SphereGeometry(12, 24, 18),
      material3D(bulbColor, {
        roughness: 0.14,
        metalness: 0.04,
        emissive: litNow ? "#ffae25" : "#101a2a",
        emissiveIntensity: litNow ? 1.5 : 0.08,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
      }),
    );
    bulb.position.set(0, 0, 42);
    bulb.castShadow = true;
    group.add(bulb);
    const filament = new T.Mesh(
      new T.TorusGeometry(2.4, 0.45, 8, 18),
      material3D(litNow ? "#ffd889" : "#69798a", {
        emissive: litNow ? "#ff9d24" : "#000000",
        emissiveIntensity: litNow ? 1.7 : 0,
        roughness: 0.3,
        metalness: 0.35,
      }),
    );
    filament.position.set(0, 0, 42);
    group.add(filament);
    if (litNow) {
      const glow = new T.PointLight(0xffb83f, 18, 95);
      glow.position.set(0, 0, 49);
      group.add(glow);
    }
  } else if (component.type === "out") {
    addBox3D(group, [76, 43, 13], [0, 0, 13], "#e0e6ef", {
      roughness: 0.32,
      metalness: 0.2,
    });
    [-1, 1].forEach((side) => {
      addCylinder3D(group, 3.2, 3.2, 1.5, [side * 9, 3, 20.5], "#06101e");
      addCylinder3D(group, 3.2, 3.2, 1.5, [side * 9, -5, 20.5], "#06101e");
    });
  }

  component.terms.forEach((terminal) => {
    const color =
      terminal.col === "#d32f2f"
        ? "#ff5d4f"
        : terminal.col === "#2563eb"
          ? "#4a9eff"
          : terminal.col === "#555"
            ? "#313b49"
            : "#f3bd55";
    addTerminal3D(group, component.id, terminal, color);
  });
}

export function pos3D(id) {
  const point = pos(id);
  return new window.THREE.Vector3(
    point.x - CX,
    200 - point.y,
    23,
  );
}

export function wireColor3D(id) {
  const [componentId, terminalName] = id.split(".");
  const terminal = comp(componentId).terms.find((item) => item.n === terminalName);
  if (terminal.col === "#d32f2f") return 0xff5147;
  if (terminal.col === "#2563eb") return 0x398dff;
  if (terminal.col === "#555") return 0x252f3d;
  return 0x31caff;
}

export function wireCurve3D(a, b) {
  const T = window.THREE;
  const start = pos3D(a);
  const end = pos3D(b);
  const arc = new T.Vector3(
    (start.x + end.x) / 2,
    (start.y + end.y) / 2,
    34 + Math.min(10, Math.abs(start.x - end.x) * 0.025),
  );
  const curve = new T.CatmullRomCurve3(
    [start, start.clone().lerp(arc, 0.55), arc, end.clone().lerp(arc, 0.55), end],
    false,
    "centripetal",
  );
  return curve;
}

export function createGuideWire3D(a, b) {
  const T = window.THREE;
  const geometry = new T.BufferGeometry().setFromPoints(
    wireCurve3D(a, b).getPoints(48),
  );
  const guide = new T.Line(
    geometry,
    new T.LineDashedMaterial({
      color: 0x00e5ff,
      dashSize: 7,
      gapSize: 5,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }),
  );
  guide.computeLineDistances();
  threeState.model.add(guide);
}

export function createWire3D(a, b, isLit, wireIndex) {
  const T = window.THREE;
  const curve = wireCurve3D(a, b);
  const color = wireColor3D(a);
  const wire = new T.Mesh(
    new T.TubeGeometry(curve, 32, 2.2, 8, false),
    material3D(color, {
      roughness: 0.24,
      metalness: 0.12,
      emissive: isLit ? 0xffc247 : color,
      emissiveIntensity: isLit ? 0.78 : 0.12,
    }),
  );
  wire.castShadow = true;
  wire.userData.wireIndex = wireIndex;
  threeState.model.add(wire);
  threeState.wireMeshes.push(wire);

  if (isLit) {
    const halo = new T.Mesh(
      new T.TubeGeometry(curve, 32, 4.2, 8, false),
      new T.MeshBasicMaterial({
        color: 0xffb83f,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    );
    threeState.model.add(halo);
  }
}

function setWireHighlighted(wire, highlighted) {
  const material = wire.material;
  if (!material?.isMeshStandardMaterial) return;
  if (highlighted) {
    if (!material.userData.normalAppearance) {
      material.userData.normalAppearance = {
        color: material.color.clone(),
        emissive: material.emissive.clone(),
        emissiveIntensity: material.emissiveIntensity,
      };
    }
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

export function setThreeWireHover(wireIndex) {
  const nextWireIndex = Number.isInteger(wireIndex) ? wireIndex : null;
  if (threeState.hoveredWireIndex === nextWireIndex) return;

  const previousWire = threeState.wireMeshes.find(
    (wire) => wire.userData.wireIndex === threeState.hoveredWireIndex,
  );
  if (previousWire) setWireHighlighted(previousWire, false);

  threeState.hoveredWireIndex = nextWireIndex;
  const currentWire = threeState.wireMeshes.find(
    (wire) => wire.userData.wireIndex === nextWireIndex,
  );
  if (currentWire) setWireHighlighted(currentWire, true);
  requestThreeDraw();
}

export function disposeThreeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (!child.material) return;
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    materials.forEach((material) => {
      if (material.map) material.map.dispose();
      material.dispose();
    });
  });
}

export function clearThreeModel() {
  while (threeState.model.children.length) {
    const child = threeState.model.children[0];
    threeState.model.remove(child);
    disposeThreeObject(child);
  }
  threeState.terminalHitAreas = [];
  threeState.wireMeshes = [];
  threeState.hoveredWireIndex = null;
  threeState.switchMeshes = [];
  threeState.switchMotions = [];
  threeState.previewWire = null;
}

export function animateThreeSwitches() {
  if (!threeState.switchMotions.length || !threeState.view3D || !threeState.renderer) return;
  const motions = threeState.switchMotions;
  const duration = 260;
  let startTime = null;

  const animate = (time) => {
    if (!threeState.view3D || !threeState.renderer) {
      threeState.switchAnimationFrame = 0;
      return;
    }
    if (startTime === null) startTime = time;
    const progress = Math.min((time - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    motions.forEach((motion) => {
      motion.object[motion.transform][motion.axis] =
        motion.from + (motion.to - motion.from) * eased;
    });
    threeState.renderer.render(threeState.scene, threeState.camera);

    if (progress < 1) {
      threeState.switchAnimationFrame = requestAnimationFrame(animate);
    } else {
      threeState.switchAnimationFrame = 0;
      threeState.switchMotions = [];
    }
  };

  threeState.switchAnimationFrame = requestAnimationFrame(animate);
}

export function render3D() {
  if (!threeState.view3D || !threeState.scene || !threeState.model) return;

  if (threeState.switchAnimationFrame) {
    cancelAnimationFrame(threeState.switchAnimationFrame);
    threeState.switchAnimationFrame = 0;
  }
  const previousState =
    threeState.renderedActivity === simState.cur ? threeState.renderedState : null;

  try {
    clearThreeModel();
    addBoard3D();
    ACTS[simState.cur].comps.forEach((component) =>
      createComponent3D(component, previousState),
    );
    if (simState.showGuide && ACTS[simState.cur].nets) {
      ACTS[simState.cur].nets.forEach((net) => {
        for (let i = 0; i < net.length - 1; i++) {
          createGuideWire3D(net[i], net[i + 1]);
        }
      });
    }
    // Draw only actual connections, not the activity's target wiring.
    simState.wires.forEach(([a, b], index) => createWire3D(a, b, lit(), index));
    threeState.renderedState = { ...simState.state };
    threeState.renderedActivity = simState.cur;
    if (threeState.switchMotions.length) animateThreeSwitches();
    else requestThreeDraw();
  } catch (error) {
    console.error("The 3D circuit model could not be updated:", error);
    setThreeMessage("The 3D model could not update. Switch to 2D to continue.");
  }
}
