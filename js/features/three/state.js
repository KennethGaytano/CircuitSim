import { THREE_CAMERA_HOME } from "../../config/constants.js";

export const threeState = {
  scene: null,
  camera: null,
  renderer: null,
  model: null,
  loadPromise: null,
  resizeObserver: null,
  renderFrame: 0,
  drag: null,
  raycaster: null,
  terminalHitAreas: [],
  wireMeshes: [],
  switchMeshes: [],
  previewWire: null,
  switchMotions: [],
  switchAnimationFrame: 0,
  renderedState: null,
  renderedActivity: -1,
  cameraState: { ...THREE_CAMERA_HOME },
  view3D: false,
  keyboardTerminalSelection: null,
};
