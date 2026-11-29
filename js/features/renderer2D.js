import { ACTS } from "../config/activities.js";
import { CX, W } from "../config/constants.js";
import { $, svg } from "../core/dom.js";
import { simState } from "../core/state.js";
import {
  doneText,
  explanationText,
  lit,
  problemText,
  shorted,
} from "./circuitLogic.js";
import { nameOf, path, pos } from "./geometry.js";

export function drawComp(c) {
  const h = c.h || 50,
    x = CX - W / 2,
    y = c.y - h / 2,
    on = lit(),
    tog = ["sw", "sw3", "brk"].includes(c.type);
  let s = `<g${tog ? ` class="tog" data-tog="${c.id}" tabindex="0" role="button" aria-label="${c.name}, ${c.type === "sw3" ? "position " + (simState.state[c.id] ? "B" : "A") : simState.state[c.id] ? "on" : "off"}"` : ""}><rect class="box" x="${x}" y="${y}" width="${W}" height="${h}" rx="8"/><text class="nm" x="${CX}" y="${y + 14}">${c.name}</text>`;
  if (c.type === "lamp")
    s +=
      `<circle cx="${CX}" cy="${c.y + 8}" r="11" fill="${on ? "var(--glow)" : "none"}" stroke="var(--wire)" stroke-width="1.5"/><path d="M${CX - 6} ${c.y + 14}L${CX + 6} ${c.y + 2}M${CX - 6} ${c.y + 2}L${CX + 6} ${c.y + 14}" stroke="var(--wire)" stroke-width="1.2"/>` +
      (on
        ? `<circle cx="${CX}" cy="${c.y + 8}" r="19" fill="var(--glow)" opacity=".3"/>`
        : "");
  else if (c.type === "sw" || c.type === "brk")
    s += `<text class="st" x="${CX}" y="${c.y + 14}">${simState.state[c.id] ? "ON" : "OFF"}</text>`;
  else if (c.type === "sw3")
    s += `<text class="st" x="${CX}" y="${c.y + 22}">Pos ${simState.state[c.id] ? "B" : "A"}</text>`;
  else if (c.type === "out") {
    const pw = simState.done && simState.state.brk;
    s += `<text class="st" x="${CX}" y="${c.y + 14}" style="${pw ? "fill:var(--ok)" : ""}">${pw ? "POWERED" : "no power"}</text>`;
  } else if (c.type === "src")
    s += `<text class="st" x="${CX}" y="${c.y + 14}">AC supply</text>`;
  s += "</g>";
  c.terms.forEach((t) => {
    const p = pos(c.id + "." + t.n),
      sel1 = simState.sel === c.id + "." + t.n;
    s += `<g class="term" data-t="${c.id}.${t.n}" tabindex="0" role="button" aria-pressed="${sel1}" aria-label="${c.name} terminal ${t.lab}"><circle class="area" cx="${p.x}" cy="${p.y}" r="25" fill="transparent"/><circle class="dot" cx="${p.x}" cy="${p.y}" r="${sel1 ? 11 : 8}" fill="${t.col}" stroke="${sel1 ? "var(--acc)" : "var(--card)"}" stroke-width="2.5"/><text class="tl" x="${p.x + (t.s === "l" ? 12 : -12)}" y="${p.y + (t.dy ? 3 : -9)}" text-anchor="${t.s === "l" ? "start" : "end"}">${t.lab}</text></g>`;
  });
  return s;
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
    s += `<path class="wire${on ? " on" : ""}" d="${path(a, b)}"/><path class="hit" data-w="${i}" d="${path(a, b)}" tabindex="0" role="button" aria-label="Remove wire from ${nameOf(a)} to ${nameOf(b)}"/>`;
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
