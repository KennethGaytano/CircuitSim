import { ACTS } from "../config/activities.js";
import { $, svg } from "../core/dom.js";
import { simState } from "../core/state.js";
import { componentMarkup2D } from "./component2D.js";
import {
  doneText,
  explanationText,
  lit,
  problemText,
  shorted,
} from "./circuitLogic.js";
import { nameOf, path } from "./geometry.js";

export function drawComp(c) {
  const lampLit = lit();
  return componentMarkup2D(c, {
    x: 180,
    y: c.y,
    state: {
      on: !!simState.state[c.id],
      position: simState.state[c.id] ? "B" : "A",
      lit: lampLit,
    },
    lampLit,
    outletPowered: simState.done && simState.state.brk,
    selectedTerminalId: simState.sel,
    keyboardEnabled: true,
  });
}

export const aLabel = (i) =>
  ACTS[i].title + (simState.solved.has(i) ? ", completed" : "");

export function renderBoard() {
  const a = ACTS[simState.cur];
  let s = "";
  if (simState.showGuide)
    a.nets.forEach((n) => {
      for (let i = 0; i < n.length - 1; i++)
        s += `<path class="guide" d="${path(n[i], n[i + 1])}"/>`;
    });
  const on = lit();
  simState.wires.forEach(([a, b], i) => {
    s += `<path class="wire${on ? " on" : ""}" data-w="${i}" d="${path(a, b)}"/><path class="hit" data-w="${i}" d="${path(a, b)}" tabindex="0" role="button" aria-label="Remove wire from ${nameOf(a)} to ${nameOf(b)}"/>`;
  });
  s +=
    a.comps.map(drawComp).join("") +
    '<path id="tmp" class="wire" style="opacity:.5" d=""/>';
  const f = document.activeElement,
    k =
      f && svg.contains(f)
        ? ["data-t", "data-tog", "data-w"].find((n) => f.hasAttribute(n))
        : null,
    v = k && f.getAttribute(k);
  svg.innerHTML = s;
  if (k) {
    const el = svg.querySelector(`[${k}="${v}"]`) || svg.querySelector(".term");
    el.focus({ preventScroll: true });
  }
  const st = $("status");
  if (simState.done) {
    st.className = "ok";
    st.textContent = doneText();
  } else {
    const need = a.nets.reduce((n, x) => n + x.length - 1, 0),
      full = simState.wires.length >= need,
      short = shorted(),
      problem = short || full ? problemText() : "";
    st.className = short || full ? "bad" : "";
    st.textContent =
      problem ||
      (full
        ? "Something is wired wrong. Tap or drag a wire to remove it, or show the guide."
        : simState.sel
          ? "Now tap another terminal to connect it."
          : simState.wires.length
            ? `Wires placed: ${simState.wires.length} of ${need}`
            : "Tap two terminals to connect them.");
  }
  $("guide").textContent = simState.showGuide ? "Hide guide" : "Show guide";
  $("next").hidden = !(simState.done && simState.cur < ACTS.length - 1);
  if (simState.done) simState.solved.add(simState.cur);
  [...$("tabs").children].forEach((b, i) => {
    b.setAttribute("aria-current", i === simState.cur);
    b.classList.toggle("done", simState.solved.has(i));
    b.setAttribute("aria-label", aLabel(i));
  });
  if (simState.done && $("explanation"))
    $("explanation").textContent = explanationText();
}
