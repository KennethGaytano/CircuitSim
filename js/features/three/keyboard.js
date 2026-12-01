import { ACTS } from "../../config/activities.js";
import { $ } from "../../core/dom.js";
import {
  addWire,
  isSameComponentConnection,
  simState,
} from "../../core/state.js";
import { toggles } from "../circuitLogic.js";
import { toggleCircuitSwitch, update } from "../simulator.js";
import { terminalLabel } from "./scene.js";
import { threeState } from "./state.js";

export function updateThreeKeyboardSwitchLabels() {
  [...$("threeSwitchControls").children].forEach((button) => {
    const component = ACTS[simState.cur].comps.find(
      (item) => item.id === button.dataset.switchId,
    );
    const current =
      component.type === "sw3"
        ? `position ${simState.state[component.id] ? "B" : "A"}`
        : simState.state[component.id]
          ? "on"
          : "off";
    button.setAttribute(
      "aria-pressed",
      String(Boolean(simState.state[component.id])),
    );
    button.textContent = `Toggle ${component.name} (currently ${current})`;
  });
}

export function updateThreeKeyboardWireControls() {
  const wireControls = $("threeWireControls");
  const activeElement = document.activeElement;
  const focusedWireIndex = wireControls.contains(activeElement)
    ? Number(activeElement.dataset.wireIndex)
    : null;

  wireControls.replaceChildren();
  simState.wires.forEach(([a, b], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.wireIndex = String(index);
    button.textContent = `Remove wire: ${terminalLabel(a)} to ${terminalLabel(b)}`;
    button.addEventListener("click", () => {
      if (threeState.interactionMode === "view") {
        $("threeKeyboardStatus").textContent =
          "Switch to Interact mode to edit wires.";
        return;
      }
      simState.wires.splice(index, 1);
      update();
      $("threeKeyboardStatus").textContent =
        `Removed wire from ${terminalLabel(a)} to ${terminalLabel(b)}.`;
    });
    wireControls.appendChild(button);
  });

  if (focusedWireIndex !== null && wireControls.children[focusedWireIndex]) {
    wireControls.children[focusedWireIndex].focus({ preventScroll: true });
  }
}

export function renderThreeKeyboardControls() {
  const terminalControls = $("threeTerminalControls");
  const switchControls = $("threeSwitchControls");
  const activeElement = document.activeElement;
  const focusedTerminalId =
    terminalControls.contains(activeElement) && activeElement.dataset.terminalId;
  const focusedSwitchId =
    switchControls.contains(activeElement) && activeElement.dataset.switchId;

  threeState.keyboardTerminalSelection = null;
  terminalControls.replaceChildren();
  switchControls.replaceChildren();
  $("threeKeyboardStatus").textContent =
    "Choose a terminal to start a connection.";

  ACTS[simState.cur].comps.forEach((component) => {
    component.terms.forEach((terminal) => {
      const id = `${component.id}.${terminal.n}`;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.terminalId = id;
      button.setAttribute("aria-pressed", "false");
      button.textContent = terminalLabel(id);
      button.addEventListener("click", () => {
        if (threeState.interactionMode === "view") {
          $("threeKeyboardStatus").textContent =
            "Switch to Interact mode to edit wires.";
          return;
        }
        if (!threeState.keyboardTerminalSelection) {
          threeState.keyboardTerminalSelection = id;
          button.setAttribute("aria-pressed", "true");
          $("threeKeyboardStatus").textContent =
            `${terminalLabel(id)} selected. Choose another terminal to connect.`;
          return;
        }

        const startId = threeState.keyboardTerminalSelection;
        threeState.keyboardTerminalSelection = null;
        terminalControls
          .querySelectorAll("button")
          .forEach((item) => item.setAttribute("aria-pressed", "false"));
        if (startId === id) {
          $("threeKeyboardStatus").textContent =
            "Choose a different terminal to make a connection.";
          return;
        }

        if (isSameComponentConnection(startId, id)) {
          $("threeKeyboardStatus").textContent =
            "Choose a terminal on a different component.";
          return;
        }
        if (!addWire(startId, id)) {
          $("threeKeyboardStatus").textContent =
            "Those terminals are already connected.";
          return;
        }
        update();
        $("threeKeyboardStatus").textContent =
          `Connected ${terminalLabel(startId)} to ${terminalLabel(id)}.`;
      });
      terminalControls.appendChild(button);
    });
  });

  toggles().forEach((component) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.switchId = component.id;
    button.addEventListener("click", () => {
      if (threeState.interactionMode === "view") {
        $("threeKeyboardStatus").textContent =
          "Switch to Interact mode to operate switches.";
        return;
      }
      toggleCircuitSwitch(component.id);
    });
    switchControls.appendChild(button);
  });

  updateThreeKeyboardSwitchLabels();
  updateThreeKeyboardWireControls();
  const focusedControl = [...terminalControls.children, ...switchControls.children].find(
    (button) =>
      button.dataset.terminalId === focusedTerminalId ||
      button.dataset.switchId === focusedSwitchId,
  );
  if (focusedControl) focusedControl.focus({ preventScroll: true });
}

export function attachThreeKeyboardListeners() {
  $("threeKeyboardControls").addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !threeState.keyboardTerminalSelection) return;

    const selectedId = threeState.keyboardTerminalSelection;
    threeState.keyboardTerminalSelection = null;
    $("threeTerminalControls")
      .querySelectorAll("button")
      .forEach((button) => button.setAttribute("aria-pressed", "false"));
    $("threeKeyboardStatus").textContent =
      `Cancelled connection from ${terminalLabel(selectedId)}.`;
    event.preventDefault();
  });
}
