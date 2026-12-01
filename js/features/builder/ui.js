import { ACTS } from "../../config/activities.js";
import { $ } from "../../core/dom.js";
import {
  buildState,
  canPlaceComponent,
  countPlacedComponents,
  getBuildActivity,
  getBuildPalette,
  hasSavedBuildState,
  setArmedBuildComponent,
} from "../../core/buildModel.js";

const BUILD_COMPONENT_SYMBOLS = {
  bat: "🔋",
  src: "⚡",
  sw: "🔘",
  sw3: "🔘",
  lamp: "💡",
  brk: "🎚️",
  out: "🔌",
};

const transparentDragImage = new Image();
transparentDragImage.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";

let draggingPaletteType = null;

function createButton(text, className = "builder-btn") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  return button;
}

export function renderBuilder() {
  const activity = getBuildActivity();
  $("buildTitle").textContent = `Build: ${activity.title}`;
  $("buildGoal").textContent = activity.goal;
  $("buildSteps").innerHTML = activity.steps.map((step) => `<li>${step}</li>`).join("");
  $("buildTip").textContent = `Tip: ${activity.tip}`;

  const palette = $("buildPalette");
  palette.replaceChildren();
  getBuildPalette(buildState.activityIndex).forEach((item) => {
    const placed = countPlacedComponents(item.type);
    const remaining = item.limit - placed;
    const button = createButton("", "builder-palette-item");
    const icon = document.createElement("span");
    icon.className = "builder-palette-symbol";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = BUILD_COMPONENT_SYMBOLS[item.type] || "⚙️";
    button.appendChild(icon);
    const label = document.createElement("span");
    label.className = "builder-palette-label";
    label.textContent = `${item.label} (${remaining} left)`;
    button.appendChild(label);
    button.disabled = !canPlaceComponent(item.type);
    button.dataset.componentType = item.type;
    button.draggable = remaining > 0;
    button.setAttribute("aria-pressed", String(buildState.armedType === item.type));
    button.setAttribute("aria-label", remaining > 0
      ? `${item.label}, ${remaining} left. Tap to arm, then tap the workspace to place it, or drag it into the 3D workspace.`
      : `${item.label} is unavailable because all components for this activity are in use.`);
    button.addEventListener("dragstart", (event) => {
      if (button.disabled) return;
      event.dataTransfer?.setData("text/component-type", item.type);
      event.dataTransfer?.setDragImage?.(transparentDragImage, 0, 0);
      document.body.dataset.buildDragType = item.type;
      draggingPaletteType = item.type;
      $("buildEmpty3D").hidden = true;
      button.classList.add("dragging");
    });
    button.addEventListener("dragend", () => {
      delete document.body.dataset.buildDragType;
      draggingPaletteType = null;
      button.classList.remove("dragging");
      renderBuilder();
    });
    button.addEventListener("click", () => {
      if (!setArmedBuildComponent(item.type)) {
        buildState.sim.message = `${item.label} limit reached for this activity.`;
      }
      document.dispatchEvent(new CustomEvent("buildmodelchange"));
    });
    palette.appendChild(button);
  });

  const properties = $("buildProperties");
  properties.replaceChildren();
  const selected = buildState.components.find((comp) => comp.id === buildState.selectedId);
  if (!selected) {
    const empty = document.createElement("p");
    empty.className = "builder-property-empty";
    empty.innerHTML = '<span class="builder-property-empty-icon" aria-hidden="true">⌖</span><strong>No component selected</strong><span>Select a part in the workspace to inspect its state, position, and terminals.</span>';
    properties.appendChild(empty);
  } else {
    const stateText = ["sw", "brk"].includes(selected.type)
      ? (selected.state?.on ? "ON" : "OFF")
      : selected.type === "sw3"
        ? `Position ${selected.state?.position || "A"}`
        : selected.type === "lamp"
          ? (selected.state?.lit ? "Lit" : selected.state?.bypassed ? "Bypassed" : "Off")
          : "—";
    const rows = [
      ["Name", selected.name],
      ["Type", selected.type],
      ["State", stateText],
      ["Position 3D", `X ${selected.x.toFixed(0)}, Y ${selected.y.toFixed(0)}`],
      ["Rotation", `${Math.round((selected.rotation * 180) / Math.PI)}°`],
      ["Terminals", selected.terminals.map((t) => t.label).join(", ")],
    ];
    rows.forEach(([label, value]) => {
      const p = document.createElement("p");
      p.className = "builder-property-row";
      p.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
      properties.appendChild(p);
    });
  }

  const hasSave = hasSavedBuildState(buildState.activityIndex);
  const saveText = hasSave ? "Saved build available for this activity." : "No saved build for this activity.";
  const status = $("buildStatus");
  const simStatus = buildState.sim.status;
  status.dataset.state = simStatus === "ok" ? "ok" : simStatus === "short" ? "bad" : ["open", "partial"].includes(simStatus) ? "warn" : "idle";
  status.textContent = `${buildState.sim.message} ${saveText}`;
  $("buildComponentCount").textContent = String(buildState.components.length);
  $("buildWireCount").textContent = String(buildState.wires.length);
  $("buildView3D").setAttribute("aria-pressed", String(buildState.viewMode === "3d"));
  $("buildView2D").setAttribute("aria-pressed", String(buildState.viewMode === "2d"));
  $("buildModeView").setAttribute("aria-pressed", String(buildState.interactionMode === "view"));
  $("buildModeInteract").setAttribute("aria-pressed", String(buildState.interactionMode === "interact"));
  $("buildCanvas3DWrap").hidden = buildState.viewMode !== "3d";
  $("buildCanvas2D").hidden = buildState.viewMode !== "2d";
  $("buildEmpty3D").hidden = buildState.components.length > 0 || !!buildState.armedType || !!draggingPaletteType;

  $("buildUndo").disabled = buildState.history.undo.length === 0;
  $("buildRedo").disabled = buildState.history.redo.length === 0;
  $("buildDelete").disabled = !buildState.selectedId;
  $("buildRotate").disabled = !buildState.selectedId;
  $("buildSave").disabled = false;
  $("buildSave").textContent = hasSave ? "Save (Saved)" : "Save";
  $("buildClearSave").disabled = !hasSave;

  $("buildActivitySelect").value = String(buildState.activityIndex);
}

export function renderBuildActivityOptions() {
  const select = $("buildActivitySelect");
  select.replaceChildren();
  ACTS.forEach((activity, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = activity.title;
    select.appendChild(option);
  });
}
