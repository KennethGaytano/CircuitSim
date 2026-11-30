import { $ } from "../../core/dom.js";
import { addBuildWire, buildState, clearArmedBuildComponent, moveBuildComponent, placeBuildComponent, pushBuildHistory, removeBuildWire, toggleBuildComponent } from "../../core/buildModel.js";
import { syncBuilderScene } from "./scene.js";

let pendingTerminal = null;
let dragging2D = null;
let toggledSwitchId = null;

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function isToggleComponent(comp) {
  return ["sw", "sw3", "brk"].includes(comp.type);
}

function switchIsOn(comp) {
  return comp.type === "sw3" ? comp.state?.position === "B" : !!comp.state?.on;
}

function finish2DDrag(allowToggle) {
  if (!dragging2D) return;
  const drag = dragging2D;
  dragging2D = null;
  if (drag.moved) {
    buildState.selectedId = drag.id;
    document.dispatchEvent(new CustomEvent("buildmodelchange"));
  } else if (allowToggle && drag.canToggle && toggleBuildComponent(drag.id)) {
    toggledSwitchId = drag.id;
    document.dispatchEvent(new CustomEvent("buildmodelchange"));
    syncBuilderScene();
  } else if (!drag.canToggle) {
    buildState.selectedId = drag.id;
    document.dispatchEvent(new CustomEvent("buildmodelchange"));
  }
}

function layoutComponents() {
  const cols = 2;
  const spacingX = 150;
  const spacingY = 95;
  const startX = 90;
  const startY = 70;
  return buildState.components.map((comp, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const lx = Number.isFinite(comp.x2d) ? comp.x2d : startX + col * spacingX;
    const ly = Number.isFinite(comp.y2d) ? comp.y2d : startY + row * spacingY;
    return { ...comp, lx, ly };
  });
}

function terminalPos(comp, termId) {
  const term = comp.terminals.find((item) => item.id === termId);
  if (!term) return { x: comp.lx, y: comp.ly };
  return {
    x: comp.lx + (term.side === "l" ? -35 : 35),
    y: comp.ly + (term.dy || 0) * 0.55,
  };
}

function terminalSide(comp, termId, point) {
  const term = comp.terminals.find((item) => item.id === termId);
  return term?.side || (point.x < comp.lx ? "l" : "r");
}

function wirePath(a, b, bend = 0, fromSide = "r", toSide = "l") {
  const handle = 22;
  const controlA = { x: a.x + (fromSide === "l" ? -handle : handle), y: a.y };
  const controlB = { x: b.x + (toSide === "l" ? -handle : handle), y: b.y };
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const normalX = (-dy / length) * bend;
  const normalY = (dx / length) * bend;
  controlA.x += normalX;
  controlA.y += normalY;
  controlB.x += normalX;
  controlB.y += normalY;
  return `M ${a.x} ${a.y} C ${controlA.x} ${controlA.y}, ${controlB.x} ${controlB.y}, ${b.x} ${b.y}`;
}

function wirePairKey(wire) {
  return [wire.from.compId, wire.to.compId].sort().join("|");
}

function wireBend(index, total) {
  if (total === 1) return 0;
  return (index - (total - 1) / 2) * 14;
}

function svgPoint(event) {
  const svg = $("build2DSvg");
  const pt = svg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  const ctm = svg.getScreenCTM();
  return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 0, y: 0 };
}

export function renderBuilder2D() {
  const svg = $("build2DSvg");
  if (!svg) return;
  const comps = layoutComponents();
  const byId = new Map(comps.map((c) => [c.id, c]));
  const maxY = comps.reduce((m, c) => Math.max(m, c.ly), 70);
  svg.setAttribute("viewBox", `0 0 360 ${Math.max(260, maxY + 80)}`);
  svg.innerHTML = "";
  const labelLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
  labelLayer.setAttribute("class", "build-label-layer");

  const wirePairCounts = new Map();
  buildState.wires.forEach((wire) => {
    const key = wirePairKey(wire);
    wirePairCounts.set(key, (wirePairCounts.get(key) || 0) + 1);
  });
  const wirePairSeen = new Map();

  buildState.wires.forEach((wire) => {
    const fromComp = byId.get(wire.from.compId);
    const toComp = byId.get(wire.to.compId);
    if (!fromComp || !toComp) return;
    const a = terminalPos(fromComp, wire.from.termId);
    const b = terminalPos(toComp, wire.to.termId);
    const pairKey = wirePairKey(wire);
    const pairIndex = wirePairSeen.get(pairKey) || 0;
    wirePairSeen.set(pairKey, pairIndex + 1);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const fromSide = terminalSide(fromComp, wire.from.termId, a);
    const toSide = terminalSide(toComp, wire.to.termId, b);
    path.setAttribute("d", wirePath(a, b, wireBend(pairIndex, wirePairCounts.get(pairKey)), fromSide, toSide));
    path.setAttribute("class", "build-wire");
    path.dataset.wireId = wire.id;
    path.addEventListener("click", () => {
      if (buildState.interactionMode !== "interact") return;
      if (removeBuildWire(wire.id)) {
        document.dispatchEvent(new CustomEvent("buildmodelchange"));
      }
    });
    svg.appendChild(path);
  });

  comps.forEach((comp) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const selected = buildState.selectedId === comp.id;
    const draggingClass = dragging2D?.id === comp.id && dragging2D.moved ? " dragging" : "";
    g.setAttribute("class", `build-comp${selected ? " selected" : ""}${draggingClass}`);
    if (selected) {
      const outline = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      outline.setAttribute("x", String(comp.lx - 39));
      outline.setAttribute("y", String(comp.ly - 26));
      outline.setAttribute("width", "78");
      outline.setAttribute("height", "52");
      outline.setAttribute("rx", "11");
      outline.setAttribute("class", "build-selection-outline");
      g.appendChild(outline);
    }
    g.addEventListener("pointerdown", (event) => {
      if (buildState.armedType || event.target.closest(".build-terminal, .build-terminal-hit")) return;
      if (buildState.interactionMode !== "interact") {
        buildState.selectedId = comp.id;
        document.dispatchEvent(new CustomEvent("buildmodelchange"));
        return;
      }
      const p = svgPoint(event);
      dragging2D = {
        id: comp.id,
        offsetX: comp.lx - p.x,
        offsetY: comp.ly - p.y,
        moved: false,
        canToggle: isToggleComponent(comp),
      };
      svg.setPointerCapture?.(event.pointerId);
    });

    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", String(comp.lx - 35));
    rect.setAttribute("y", String(comp.ly - 22));
    rect.setAttribute("width", "70");
    rect.setAttribute("height", "44");
    rect.setAttribute("rx", "8");
    const switchStateClass = isToggleComponent(comp) ? (switchIsOn(comp) ? " sw-on" : " sw-off") : "";
    const toggleAnimationClass = comp.id === toggledSwitchId ? " toggled" : "";
    rect.setAttribute("class", `build-comp-box${comp.type === "lamp" && comp.state?.lit ? " lit" : ""}${switchStateClass}${toggleAnimationClass}`);
    g.appendChild(rect);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", String(comp.lx));
    label.setAttribute("y", String(comp.ly + 4));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "build-comp-label");
    label.textContent = comp.name;
    g.appendChild(label);

    comp.terminals.forEach((term) => {
      const p = terminalPos(comp, term.id);
      const hit = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      hit.setAttribute("cx", String(p.x));
      hit.setAttribute("cy", String(p.y));
      hit.setAttribute("r", "12");
      hit.setAttribute("class", "build-terminal-hit");
      hit.addEventListener("click", (event) => {
        event.stopPropagation();
        if (buildState.armedType || buildState.interactionMode !== "interact") return;
        const ref = { compId: comp.id, termId: term.id };
        if (!pendingTerminal) {
          pendingTerminal = ref;
          buildState.sim.message = `Terminal ${term.label} selected. Click another terminal to connect.`;
          document.dispatchEvent(new CustomEvent("buildmodelchange"));
          return;
        }
        if (pendingTerminal.compId === ref.compId && pendingTerminal.termId === ref.termId) {
          pendingTerminal = null;
          renderBuilder2D();
          return;
        }
        const wire = addBuildWire(pendingTerminal, ref);
        pendingTerminal = null;
        if (wire) document.dispatchEvent(new CustomEvent("buildmodelchange"));
        else renderBuilder2D();
      });
      g.appendChild(hit);

      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", String(p.x));
      circle.setAttribute("cy", String(p.y));
      circle.setAttribute("r", "5");
      circle.setAttribute("class", `build-terminal${pendingTerminal?.compId === comp.id && pendingTerminal?.termId === term.id ? " active" : ""}`);
      g.appendChild(circle);

      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", String(p.x + (term.side === "l" ? -8 : 8)));
      t.setAttribute("y", String(p.y + 3));
      t.setAttribute("text-anchor", term.side === "l" ? "end" : "start");
      t.setAttribute("class", `build-terminal-label${draggingClass ? " dragging-label" : ""}`);
      t.textContent = term.label;
      labelLayer.appendChild(t);
    });

    svg.appendChild(g);
  });

  svg.appendChild(labelLayer);

  svg.onpointermove = (event) => {
    if (!dragging2D) return;
    const p = svgPoint(event);
    const x = Math.max(45, Math.min(315, p.x + dragging2D.offsetX));
    const y = Math.max(35, Math.min(225, p.y + dragging2D.offsetY));
    if (!dragging2D.moved) { pushBuildHistory(); dragging2D.moved = true; }
    moveBuildComponent(dragging2D.id, { x2d: x, y2d: y });
    renderBuilder2D();
  };
  svg.onpointerdown = (event) => {
    if (!buildState.armedType || event.button !== 0) return;
    const type = buildState.armedType;
    clearArmedBuildComponent();
    const point = svgPoint(event);
    const x = Math.max(45, Math.min(315, point.x));
    const y = Math.max(35, Math.min(225, point.y));
    const placed = placeBuildComponent(type, { x2d: x, y2d: y });
    if (placed) document.dispatchEvent(new CustomEvent("buildmodelchange"));
    else renderBuilder2D();
  };
  svg.onpointerup = () => finish2DDrag(true);
  svg.onpointerleave = () => finish2DDrag(false);
  svg.classList.toggle("placing", !!buildState.armedType);

  toggledSwitchId = null;
  $("buildEmpty2D").hidden = buildState.components.length > 0;
}
