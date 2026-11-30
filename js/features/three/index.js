import { ACTS } from "../../config/activities.js";
import { THREE_MODULE_URL } from "../../config/constants.js";
import { $ } from "../../core/dom.js";
import { simState } from "../../core/state.js";
import { init3D, render3D, resize3D } from "./scene.js";
import { threeState } from "./state.js";

export function loadThreeLibrary() {
  if (window.THREE) return Promise.resolve(window.THREE);
  if (threeState.loadPromise) return threeState.loadPromise;

  // Keep the 2D simulator lightweight until the user asks for 3D.
  threeState.loadPromise = import(THREE_MODULE_URL)
    .then((library) => {
      window.THREE = library;
      return library;
    })
    .catch((error) => {
      threeState.loadPromise = null;
      throw error;
    });

  return threeState.loadPromise;
}

export function setThreeMessage(message) {
  const messageElement = $("threeMessage");
  messageElement.textContent = message;
  messageElement.hidden = !message;
}

export function updateViewControls() {
  const viewMode = threeState.interactionMode === "view";

  $("stage").classList.toggle("is-3d", threeState.view3D);
  $("view2D").setAttribute("aria-pressed", String(!threeState.view3D));
  $("view3D").setAttribute("aria-pressed", String(threeState.view3D));
  $("threeControls").hidden = !threeState.view3D;
  $("svg").inert = threeState.view3D;
  $("svg").setAttribute("aria-hidden", String(threeState.view3D));
  $("threeCanvas").setAttribute("aria-hidden", String(!threeState.view3D));
  $("threeViewMode").setAttribute("aria-pressed", String(viewMode));
  $("threeInteractMode").setAttribute("aria-pressed", String(!viewMode));
  $("threeKeyboardControls").hidden = viewMode;
  $("threeControlsHint").textContent = viewMode
    ? "View mode: drag to rotate, pinch/scroll/buttons to zoom. Switch to Interact to edit wires and switches."
    : "Interact mode: click a switch to toggle it, drag terminals to connect, drag a wire to remove, or drag empty space to rotate.";
  $("threeCanvas").setAttribute(
    "aria-label",
    viewMode
      ? `3D model of ${ACTS[simState.cur].title}. View mode. Drag to rotate, or pinch and zoom. Switch to Interact mode to edit wires and switches.`
      : `3D model of ${ACTS[simState.cur].title}. Interact mode. Click a switch or breaker to toggle it, drag between terminals to connect wires, drag a wire to remove it, drag elsewhere to rotate, or pinch to zoom.`,
  );
}



export async function setViewMode(show3D) {
  if (threeState.view3D === show3D && (!show3D || threeState.renderer)) return;
  threeState.view3D = show3D;
  updateViewControls();

  if (!show3D) {
    if (threeState.switchAnimationFrame) {
      cancelAnimationFrame(threeState.switchAnimationFrame);
      threeState.switchAnimationFrame = 0;
    }
    setThreeMessage("");
    return;
  }

  setThreeMessage("Loading the 3D circuit model…");
  try {
    await loadThreeLibrary();
    if (!threeState.view3D) return;
    if (!threeState.renderer) init3D();
    resize3D();
    setThreeMessage("");
    render3D();
  } catch (error) {
    console.error("The 3D view could not be started:", error);
    threeState.view3D = false;
    updateViewControls();
    setThreeMessage("3D view is unavailable. The 2D simulator is still active.");
  }
}

export {
  animateThreeSwitches,
  clearThreeModel,
  createComponent3D,
  createGuideWire3D,
  createWire3D,
  init3D,
  render3D,
  requestThreeDraw,
  resize3D,
  setCameraPosition,
  terminalLabel,
} from "./scene.js";
export {
  attachThreeButtons,
  reset3DView,
  rotate3DView,
  setThreeInteractionMode,
  zoom3D,
} from "./controls.js";
export {
  attachThreeKeyboardListeners,
  renderThreeKeyboardControls,
  updateThreeKeyboardSwitchLabels,
  updateThreeKeyboardWireControls,
} from "./keyboard.js";
