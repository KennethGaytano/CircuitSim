import { $, svg } from "../core/dom.js";
import { addWire, simState } from "../core/state.js";
import { pos } from "./geometry.js";
import { renderAll, toggleCircuitSwitch, update } from "./simulator.js";

export function pt(e) {
  const r = svg.getBoundingClientRect(),
    v = svg.viewBox.baseVal;
  return {
    x: ((e.clientX - r.left) * v.width) / r.width,
    y: ((e.clientY - r.top) * v.height) / r.height,
  };
}

export function initInput2D() {
  svg.addEventListener("pointerdown", (e) => {
    const w = e.target.closest(".hit[data-w]");
    if (w) {
      simState.drag = {
        wireIndex: +w.dataset.w,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      };
      return;
    }
    const t = e.target.closest(".term");
    if (!t) return;
    e.preventDefault();
    simState.drag = { id: t.dataset.t, moved: false };
  });

  window.addEventListener("pointermove", (e) => {
    if (!simState.drag) return;
    if (Number.isInteger(simState.drag.wireIndex)) {
      if (
        !simState.drag.moved &&
        Math.hypot(e.clientX - simState.drag.startX, e.clientY - simState.drag.startY) >= 8
      )
        simState.drag.moved = true;
      if (simState.drag.moved) $("status").textContent = "Release to remove this wire.";
      return;
    }
    const p = pt(e),
      a = pos(simState.drag.id),
      tmp = $("tmp");
    simState.drag.moved = true;
    if (tmp) tmp.setAttribute("d", `M${a.x} ${a.y}L${p.x} ${p.y}`);
  });

  window.addEventListener("pointerup", (e) => {
    if (simState.drag && Number.isInteger(simState.drag.wireIndex)) {
      const d = simState.drag;
      simState.drag = null;
      if (d.moved) {
        simState.wires.splice(d.wireIndex, 1);
        simState.sel = null;
        simState.skipWireClick = true;
        window.setTimeout(() => {
          simState.skipWireClick = false;
        }, 0);
        update();
      }
      return;
    }
    if (!simState.drag) return;
    const d = simState.drag;
    simState.drag = null;
    const el = document.elementFromPoint(e.clientX, e.clientY),
      t = el && el.closest && el.closest(".term"),
      id = t && svg.contains(t) ? t.dataset.t : null;
    if (id && id !== d.id) {
      addWire(d.id, id);
      simState.sel = null;
    } else if (id === d.id) {
      if (simState.sel && simState.sel !== id) {
        addWire(simState.sel, id);
        simState.sel = null;
      } else simState.sel = simState.sel === id ? null : id;
    } else simState.sel = null;
    update();
  });

  svg.addEventListener("click", (e) => {
    const w = e.target.closest("[data-w]");
    if (w) {
      if (simState.skipWireClick) {
        simState.skipWireClick = false;
        return;
      }
      simState.wires.splice(+w.dataset.w, 1);
      simState.sel = null;
      update();
      return;
    }
    const g = e.target.closest("[data-tog]");
    if (g) toggleCircuitSwitch(g.dataset.tog);
  });

  svg.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const el = e.target.closest(".term,.hit,.tog");
    if (!el) return;
    e.preventDefault();
    if (e.repeat) return;
    if (el.dataset.t) {
      const id = el.dataset.t;
      if (simState.sel && simState.sel !== id) {
        addWire(simState.sel, id);
        simState.sel = null;
      } else simState.sel = simState.sel === id ? null : id;
      update();
    } else el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });

  // A finger on a terminal draws a wire; anywhere else on the board scrolls the page
  svg.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest(".term")) e.preventDefault();
    },
    { passive: false },
  );

  window.addEventListener("pointercancel", () => {
    if (simState.drag) {
      simState.drag = null;
      renderAll();
    }
  });
}
