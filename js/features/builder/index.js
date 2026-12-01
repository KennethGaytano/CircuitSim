import { $ } from "../../core/dom.js";
import {
  buildState,
  clearSavedBuildState,
  deleteSelectedBuildComponent,
  loadBuildActivity,
  persistBuildState,
  redoBuild,
  rotateBuildComponent,
  simulateBuildCircuit,
  undoBuild,
} from "../../core/buildModel.js";
import { show } from "../navigation.js";
import {
  initBuilderScene,
  removeBuilderSelection,
  setBuilderInteractionMode,
  syncBuilderScene,
} from "./scene.js";
import { adjustBuild2DZoom, renderBuilder2D } from "./schematic2D.js";
import { renderBuildActivityOptions, renderBuilder } from "./ui.js";

function setBuildView(mode) {
  buildState.viewMode = mode;
  renderBuilder();
  if (mode === "3d") syncBuilderScene();
  if (mode === "2d") renderBuilder2D();
}

function setMode(mode) {
  setBuilderInteractionMode(mode);
  renderBuilder();
}

function refreshBuildSimulation() {
  const result = simulateBuildCircuit();
  buildState.sim.running = result.status === "ok" || result.status === "partial";
  buildState.sim.status = result.status;
  buildState.sim.message = result.message;
  renderBuilder();
  renderBuilder2D();
  syncBuilderScene();
}

function showBuildConfirmation({ title, description, cancelLabel, confirmLabel, action }) {
  $("buildResetTitle").textContent = title;
  $("buildResetDescription").textContent = description;
  $("buildResetCancel").textContent = cancelLabel;
  $("buildResetConfirm").textContent = confirmLabel;
  $("buildResetDialog").dataset.action = action;
  $("buildResetDialog").showModal();
  $("buildResetCancel").focus();
}

export async function openBuildMode(activityIndex = buildState.activityIndex, options = {}) {
  loadBuildActivity(activityIndex, options);
  renderBuildActivityOptions();
  renderBuilder();
  renderBuilder2D();
  show("builder", "buildTitle");
  await initBuilderScene();
  refreshBuildSimulation();
}

export async function openSavedBuildMode(activityIndex = buildState.activityIndex) {
  await openBuildMode(activityIndex, { restoreSaved: true });
}

export function setupBuilder() {
  renderBuildActivityOptions();

  $("buildBack").addEventListener("click", () => show("menu", "menuTitle"));
  $("buildActivitySelect").addEventListener("change", (event) => {
    openBuildMode(Number(event.target.value), { restoreSaved: true });
  });
  $("buildView3D").addEventListener("click", () => setBuildView("3d"));
  $("buildView2D").addEventListener("click", () => setBuildView("2d"));
  $("build2DZoomOut").addEventListener("click", () => adjustBuild2DZoom(-1));
  $("build2DZoomIn").addEventListener("click", () => adjustBuild2DZoom(1));
  $("buildModeView").addEventListener("click", () => setMode("view"));
  $("buildModeInteract").addEventListener("click", () => setMode("interact"));
  $("buildReset").addEventListener("click", () => {
    showBuildConfirmation({
      title: "Reset this build?",
      description: "This removes all components and wires from the current workspace. This action cannot be undone.",
      cancelLabel: "Keep building",
      confirmLabel: "Reset build",
      action: "reset",
    });
  });
  $("buildResetCancel").addEventListener("click", () => $("buildResetDialog").close());
  $("buildResetConfirm").addEventListener("click", () => {
    const action = $("buildResetDialog").dataset.action;
    $("buildResetDialog").close();
    if (action === "clear-save") {
      clearSavedBuildState(buildState.activityIndex);
      buildState.sim.message = "Saved build cleared for this activity.";
      renderBuilder();
      renderBuilder2D();
      return;
    }
    openBuildMode(buildState.activityIndex);
  });
  $("buildDelete").addEventListener("click", () => {
    removeBuilderSelection();
  });
  $("buildRotate").addEventListener("click", () => {
    if (rotateBuildComponent(buildState.selectedId)) {
      refreshBuildSimulation();
    }
  });
  $("buildUndo").addEventListener("click", () => {
    if (undoBuild()) {
      refreshBuildSimulation();
    }
  });
  $("buildRedo").addEventListener("click", () => {
    if (redoBuild()) {
      refreshBuildSimulation();
    }
  });
  $("buildSave").addEventListener("click", () => {
    persistBuildState();
    buildState.sim.message = "Build saved locally for this activity.";
    renderBuilder();
    renderBuilder2D();
  });
  $("buildClearSave").addEventListener("click", () => {
    showBuildConfirmation({
      title: "Clear the saved build?",
      description: "This removes the saved copy for this activity. Your current workspace will stay as it is.",
      cancelLabel: "Keep save",
      confirmLabel: "Clear save",
      action: "clear-save",
    });
  });
  document.addEventListener("keydown", (event) => {
    if ($("builder").hidden) return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); removeBuilderSelection(); }
    if (event.key.toLowerCase() === "r") { event.preventDefault(); if (rotateBuildComponent(buildState.selectedId)) { syncBuilderScene(); renderBuilder(); renderBuilder2D(); } }
  });

  document.addEventListener("buildmodelchange", () => {
    refreshBuildSimulation();
  });

  renderBuilder();
}
