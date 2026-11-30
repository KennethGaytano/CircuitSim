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
import { renderBuilder2D } from "./schematic2D.js";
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

export async function openBuildMode(activityIndex = buildState.activityIndex, options = {}) {
  loadBuildActivity(activityIndex, options);
  renderBuildActivityOptions();
  renderBuilder();
  renderBuilder2D();
  show("builder", "buildTitle");
  await initBuilderScene();
  syncBuilderScene();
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
  $("buildModeView").addEventListener("click", () => setMode("view"));
  $("buildModeInteract").addEventListener("click", () => setMode("interact"));
  $("buildReset").addEventListener("click", () => {
    $("buildResetDialog").showModal();
    $("buildResetCancel").focus();
  });
  $("buildResetCancel").addEventListener("click", () => $("buildResetDialog").close());
  $("buildResetConfirm").addEventListener("click", () => {
    $("buildResetDialog").close();
    openBuildMode(buildState.activityIndex);
  });
  $("buildDelete").addEventListener("click", () => {
    removeBuilderSelection();
  });
  $("buildRotate").addEventListener("click", () => {
    if (rotateBuildComponent(buildState.selectedId)) {
      syncBuilderScene();
      renderBuilder();
    }
  });
  $("buildUndo").addEventListener("click", () => {
    if (undoBuild()) {
      syncBuilderScene();
      renderBuilder();
    }
  });
  $("buildRedo").addEventListener("click", () => {
    if (redoBuild()) {
      syncBuilderScene();
      renderBuilder();
    }
  });
  $("buildSave").addEventListener("click", () => {
    persistBuildState();
    buildState.sim.message = "Build saved locally for this activity.";
    renderBuilder();
    renderBuilder2D();
  });
  $("buildClearSave").addEventListener("click", () => {
    if (!window.confirm("Clear the saved build for this activity? This cannot be undone.")) return;
    clearSavedBuildState(buildState.activityIndex);
    buildState.sim.message = "Saved build cleared for this activity.";
    renderBuilder();
    renderBuilder2D();
  });
  $("buildSimulate").addEventListener("click", () => {
    const result = simulateBuildCircuit();
    buildState.sim.running = result.status === "ok" || result.status === "partial";
    buildState.sim.status = result.status;
    buildState.sim.message = result.message;
    renderBuilder();
    renderBuilder2D();
    syncBuilderScene();
  });

  document.addEventListener("keydown", (event) => {
    if ($("builder").hidden) return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); removeBuilderSelection(); }
    if (event.key.toLowerCase() === "r") { event.preventDefault(); if (rotateBuildComponent(buildState.selectedId)) { syncBuilderScene(); renderBuilder(); renderBuilder2D(); } }
  });

  document.addEventListener("buildmodelchange", () => {
    renderBuilder();
    renderBuilder2D();
  });

  renderBuilder();
}
