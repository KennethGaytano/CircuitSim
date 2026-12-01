import { THREE_CAMERA_HOME } from "../../config/constants.js";
import { $ } from "../../core/dom.js";
import {
  addWire,
  isSameComponentConnection,
  simState,
} from "../../core/state.js";
import { toggleCircuitSwitch, update } from "../simulator.js";
import { setThreeMessage, setViewMode, updateViewControls } from "./index.js";
import {
  disposeThreeObject,
  material3D,
  pos3D,
  render3D,
  requestThreeDraw,
  resize3D,
  setCameraPosition,
  setThreeWireHover,
  terminalLabel,
} from "./scene.js";
import { threeState } from "./state.js";

const MIN_ZOOM_RADIUS = 440;
const MAX_ZOOM_RADIUS = 1100;

function setZoomRadius(radius) {
  threeState.cameraState.radius = Math.max(
    MIN_ZOOM_RADIUS,
    Math.min(MAX_ZOOM_RADIUS, radius),
  );
  setCameraPosition();
}

export function setupThreeControls(canvas) {
  const touchPointers = new Map();
  let pinchStartDistance = 0;
  let pinchStartRadius = THREE_CAMERA_HOME.radius;

  const touchDistance = () => {
    const [first, second] = [...touchPointers.values()];
    return first && second
      ? Math.hypot(first.x - second.x, first.y - second.y)
      : 0;
  };

  const cancelDrag = () => {
    if (threeState.drag && threeState.drag.mode === "connect") {
      clearPreviewWire3D();
    }
    threeState.drag = null;
    canvas.style.cursor = "";
  };

  const removeTouchPointer = (event) => {
    if (event.pointerType !== "touch") return;
    touchPointers.delete(event.pointerId);
    if (touchPointers.size < 2) pinchStartDistance = 0;
  };

  const updateWireHover = (event) => {
    const wireIndex =
      event.pointerType === "touch" ? null : wireAt3D(event, canvas);
    setThreeWireHover(wireIndex);
    canvas.style.cursor =
      Number.isInteger(wireIndex) && threeState.interactionMode === "interact"
        ? "pointer"
        : "";
  };

  canvas.addEventListener("pointerdown", (event) => {
    if (
      !threeState.view3D ||
      event.button !== 0 ||
      !threeState.camera ||
      !threeState.raycaster
    )
      return;

    canvas.setPointerCapture(event.pointerId);
    if (event.pointerType === "touch") {
      touchPointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      if (touchPointers.size === 2) {
        cancelDrag();
        pinchStartDistance = touchDistance();
        pinchStartRadius = threeState.cameraState.radius;
        return;
      }
      if (touchPointers.size > 2) return;
    }

    let mode = "camera";
    let terminalId = null;
    let wireIndex = null;
    let toggleId = null;

    if (threeState.interactionMode === "interact") {
      terminalId = terminalAt3D(event, canvas);
      if (terminalId) {
        mode = "connect";
      } else {
        wireIndex = wireAt3D(event, canvas);
        if (Number.isInteger(wireIndex)) mode = "remove";
        else {
          toggleId = switchAt3D(event, canvas);
          if (toggleId) mode = "switch";
        }
      }
    }

    threeState.drag = {
      pointerId: event.pointerId,
      mode,
      x: event.clientX,
      y: event.clientY,
      terminalId,
      wireIndex,
      toggleId,
    };
    if (mode === "connect") {
      canvas.style.cursor = "crosshair";
      createPreviewWire3D(pos3D(terminalId));
    } else if (mode === "remove") {
      canvas.style.cursor = "pointer";
    } else if (mode === "switch") {
      canvas.style.cursor = "pointer";
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!threeState.view3D) return;
    if (event.pointerType === "touch" && touchPointers.has(event.pointerId)) {
      touchPointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      if (pinchStartDistance > 0 && touchPointers.size >= 2) {
        const distance = touchDistance();
        if (distance > 0) {
          setZoomRadius(
            (pinchStartRadius * pinchStartDistance) / distance,
          );
        }
        return;
      }
    }
    if (!threeState.drag) {
      updateWireHover(event);
      return;
    }
    if (threeState.drag.pointerId !== event.pointerId) return;
    if (
      threeState.drag.mode === "switch" &&
      Math.hypot(
        event.clientX - threeState.drag.x,
        event.clientY - threeState.drag.y,
      ) >= 7
    ) {
      threeState.drag.mode = "camera";
      canvas.style.cursor = "grabbing";
    }
    if (threeState.drag.mode === "camera") {
      const moveEvents = event.getCoalescedEvents?.() || [event];
      const rect = canvas.getBoundingClientRect();
      const sensitivity = 3.2 / Math.max(rect.width, 1);
      for (const moveEvent of moveEvents) {
        const dx = moveEvent.clientX - threeState.drag.x;
        const dy = moveEvent.clientY - threeState.drag.y;
        threeState.drag.x = moveEvent.clientX;
        threeState.drag.y = moveEvent.clientY;
        rotate3DView(dx * sensitivity, dy * sensitivity);
      }
    } else if (threeState.drag.mode === "connect") {
      const start = pos3D(threeState.drag.terminalId);
      const moveEvents = event.getCoalescedEvents?.() || [event];
      let end = null;
      for (const moveEvent of moveEvents) {
        const targetId = terminalAt3D(moveEvent, canvas);
        end = targetId
          ? pos3D(targetId)
          : pointerPoint3D(moveEvent, canvas, start);
      }
      if (end) updatePreviewWire3D(end);
    }
  });

  canvas.addEventListener("pointerup", (event) => {
    removeTouchPointer(event);
    if (!threeState.drag || threeState.drag.pointerId !== event.pointerId) return;
    const drag = threeState.drag;
    threeState.drag = null;
    canvas.style.cursor = "";

    if (drag.mode === "connect") {
      const targetId = terminalAt3D(event, canvas);
      clearPreviewWire3D();
      if (targetId && targetId !== drag.terminalId) {
        if (isSameComponentConnection(drag.terminalId, targetId)) {
          $("status").className = "bad";
          $("status").textContent =
            "Connect terminals on different components.";
        } else if (addWire(drag.terminalId, targetId)) {
          simState.sel = null;
          update();
          updateWireHover(event);
          return;
        }
      }
      requestThreeDraw();
    } else if (drag.mode === "switch") {
      toggleCircuitSwitch(drag.toggleId);
    } else if (
      drag.mode === "remove" &&
      Number.isInteger(drag.wireIndex) &&
      drag.wireIndex >= 0 &&
      drag.wireIndex < simState.wires.length
    ) {
      simState.wires.splice(drag.wireIndex, 1);
      simState.sel = null;
      update();
    }
    updateWireHover(event);
  });

  canvas.addEventListener("pointercancel", (event) => {
    removeTouchPointer(event);
    if (!threeState.drag || threeState.drag.pointerId !== event.pointerId) return;
    if (threeState.drag.mode === "connect") clearPreviewWire3D();
    threeState.drag = null;
    canvas.style.cursor = "";
    requestThreeDraw();
    updateWireHover(event);
  });
  canvas.addEventListener("pointerleave", () => {
    setThreeWireHover(null);
    canvas.style.cursor = "";
  });
  canvas.addEventListener("lostpointercapture", removeTouchPointer);
  canvas.addEventListener("wheel", (event) => {
    if (!threeState.view3D) return;
    event.preventDefault();
    zoom3D(event.deltaY < 0 ? 0.9 : 1.1);
  }, { passive: false });
}

export function setThreePointerRay(event, canvas) {
  if (!threeState.raycaster || !threeState.camera) return false;
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return false;
  const pointer = new window.THREE.Vector2(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
  );
  threeState.raycaster.setFromCamera(pointer, threeState.camera);
  return true;
}

export function terminalAt3D(event, canvas) {
  if (!setThreePointerRay(event, canvas)) return null;
  const hit = threeState.raycaster.intersectObjects(
    threeState.terminalHitAreas,
    false,
  )[0];
  return hit ? hit.object.userData.terminalId : null;
}

export function wireAt3D(event, canvas) {
  if (!setThreePointerRay(event, canvas)) return null;
  const hit = threeState.raycaster.intersectObjects(threeState.wireMeshes, false)[0];
  return hit ? hit.object.userData.wireIndex : null;
}

export function switchAt3D(event, canvas) {
  if (!setThreePointerRay(event, canvas)) return null;
  const hit = threeState.raycaster.intersectObjects(threeState.switchMeshes, false)[0];
  return hit ? hit.object.userData.toggleId : null;
}

export function pointerPoint3D(event, canvas, start = null) {
  if (!setThreePointerRay(event, canvas)) return null;
  const T = window.THREE;
  const dragHeight = Number.isFinite(start?.z) ? start.z : 23;
  const terminalPlane = new T.Plane(new T.Vector3(0, 0, 1), -dragHeight);
  return threeState.raycaster.ray.intersectPlane(terminalPlane, new T.Vector3());
}

export function createPreviewWire3D(start) {
  const T = window.THREE;
  const initialEnd = start.clone().add(new T.Vector3(0, 0, 1));
  const curve = new T.CatmullRomCurve3([start, initialEnd]);
  threeState.previewWire = new T.Mesh(
    new T.TubeGeometry(curve, 20, 1.8, 8, false),
    material3D("#72eaff", {
      roughness: 0.24,
      emissive: "#00a9d2",
      emissiveIntensity: 0.8,
    }),
  );
  threeState.previewWire.frustumCulled = false;
  threeState.model.add(threeState.previewWire);
  requestThreeDraw();
}

export function updatePreviewWire3D(end) {
  if (!threeState.previewWire || !threeState.drag || !threeState.drag.terminalId)
    return;
  const T = window.THREE;
  const start = pos3D(threeState.drag.terminalId);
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
  const geometry = new T.TubeGeometry(curve, 20, 1.8, 8, false);
  threeState.previewWire.geometry.dispose();
  threeState.previewWire.geometry = geometry;
  requestThreeDraw();
}

export function clearPreviewWire3D() {
  if (!threeState.previewWire) return;
  threeState.model.remove(threeState.previewWire);
  disposeThreeObject(threeState.previewWire);
  threeState.previewWire = null;
}

export function setThreeInteractionMode(mode) {
  if (threeState.interactionMode === mode) return;
  threeState.interactionMode = mode;
  if (mode === "view") {
    if (threeState.drag && threeState.drag.mode === "connect") clearPreviewWire3D();
    threeState.drag = null;
    const canvas = $("threeCanvas");
    if (canvas) canvas.style.cursor = "";
    threeState.keyboardTerminalSelection = null;
  }
  updateViewControls();
}

export function rotate3DView(thetaChange, phiChange) {
  threeState.cameraState.theta += thetaChange;
  threeState.cameraState.phi = Math.max(
    0.2,
    Math.min(1.42, threeState.cameraState.phi + phiChange),
  );
  setCameraPosition();
}

export function zoom3D(factor) {
  setZoomRadius(threeState.cameraState.radius * factor);
}

export function reset3DView() {
  threeState.cameraState = { ...THREE_CAMERA_HOME };
  setCameraPosition();
}

export function attachThreeButtons() {
  $("view2D").onclick = () => setViewMode(false);
  $("view3D").onclick = () => setViewMode(true);
  $("threeViewMode").onclick = () => setThreeInteractionMode("view");
  $("threeInteractMode").onclick = () => setThreeInteractionMode("interact");
  $("rotateLeft3D").onclick = () => rotate3DView(-0.14, 0);
  $("rotateRight3D").onclick = () => rotate3DView(0.14, 0);
  $("rotateUp3D").onclick = () => rotate3DView(0, -0.12);
  $("rotateDown3D").onclick = () => rotate3DView(0, 0.12);
  $("zoomOut3D").onclick = () => zoom3D(1.15);
  $("zoomIn3D").onclick = () => zoom3D(0.87);
  $("reset3DView").onclick = () => reset3DView();
}
