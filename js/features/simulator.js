import { ACTS, DEFS } from "../config/activities.js";
import { $, svg } from "../core/dom.js";
import { isSameComponentConnection, simState } from "../core/state.js";
import { check, explanationText } from "./circuitLogic.js";
import { aLabel, renderBoard } from "./renderer2D.js";
import { persist } from "./storage.js";
import {
  render3D,
  renderThreeKeyboardControls,
  updateThreeKeyboardSwitchLabels,
  updateThreeKeyboardWireControls,
  updateViewControls,
} from "./three/index.js";
import { threeState } from "./three/state.js";

export function renderAll() {
  renderBoard();
  updateThreeKeyboardSwitchLabels();
  updateThreeKeyboardWireControls();
  persist();
  render3D();
}

export function update() {
  simState.done = check();
  renderAll();
}

export function explain() {
  $("explanation").textContent = explanationText();
}

export function toggleCircuitSwitch(id) {
  if (simState.done) {
    simState.state[id] = !simState.state[id];
    renderAll();
  } else {
    $("status").className = "bad";
    $("status").textContent = "Finish the wiring first, then switch it on.";
  }
}

export function load(i, reset = false) {
  simState.cur = i;
  if (threeState.view3D) updateViewControls();
  const saved = !reset && simState.snapshots[i];
  simState.wires = (
    saved && Array.isArray(saved.wires)
      ? saved.wires
      : (ACTS[i].initial || []).map((w) => [...w])
  ).filter(
    (wire) =>
      Array.isArray(wire) &&
      wire.length === 2 &&
      !isSameComponentConnection(wire[0], wire[1]),
  );
  simState.sel = null;
  simState.state =
    saved && saved.state && typeof saved.state === "object" ? saved.state : {};
  simState.done = false;
  simState.showGuide = false;
  const a = ACTS[i];
  renderThreeKeyboardControls();
  $("title").textContent = a.title;
  $("goal").textContent = a.goal;
  $("tip").textContent = "Tip: " + a.tip;
  $("steps").innerHTML = a.steps.map((x) => `<li>${x}</li>`).join("");
  $("explanation").textContent = "";
  $("interactionHelp").textContent =
    "How to wire: drag from one terminal (circle) to a terminal on a different component, or tap one then the other. Tap or drag a wire to remove it. When the circuit is complete, tap the switch or breaker to turn it on. On a keyboard, use Tab and Enter.";
  const ys = a.comps.map((c) => c.y + (c.h || 50) / 2);
  svg.setAttribute("viewBox", `0 0 360 ${Math.max(...ys) + 8}`);
  update();
}

export function setupSimulatorActions() {
  $("how").open = matchMedia("(min-width:52rem)").matches;

  // Update disclosure state on window resize
  window.addEventListener("resize", () => {
    $("how").open = matchMedia("(min-width:52rem)").matches;
  });
  $("undo").onclick = () => {
    simState.wires.pop();
    simState.sel = null;
    update();
  };
  $("reset").onclick = () => {
    simState.solved.delete(simState.cur);
    load(simState.cur, true);
  };
  $("guide").onclick = () => {
    simState.showGuide = !simState.showGuide;
    renderAll();
  };
  $("explain").onclick = explain;
  $("next").onclick = () => load(simState.cur + 1);
  $("defBtn").onclick = () => {
    const d = DEFS[simState.cur];
    $("defTitle").textContent = ACTS[simState.cur].title;
    $("defText").textContent = d.text;
    $("defTerms").innerHTML = d.terms
      .map(([t, m]) => `<dt>${t}</dt><dd>${m}</dd>`)
      .join("");
    $("def").showModal();
    $("def").scrollTop = 0;
  };
  $("defClose").onclick = () => $("def").close();
  $("def").addEventListener("click", (e) => {
    if (e.target === $("def")) $("def").close();
  });
  ACTS.forEach((a, i) => {
    const b = document.createElement("button");
    const [n, l] = a.name.split(". "),
      label = l || a.title;
    b.innerHTML = `<b>${n}</b><small>${label.replace(/ (switch|wiring)$/, "").replace("Three-way", "3-way")}</small>`;
    b.setAttribute("aria-label", a.title);
    b.onclick = () => load(i);
    $("tabs").appendChild(b);
  });
}
