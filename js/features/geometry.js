import { ACTS } from "../config/activities.js";
import { CX, W } from "../config/constants.js";
import { simState } from "../core/state.js";

export const comp = (id) => ACTS[simState.cur].comps.find((c) => c.id === id);

export function pos(id) {
  const [c, t] = id.split(".");
  const co = comp(c),
    tm = co.terms.find((x) => x.n === t);
  return { x: CX + (tm.s === "l" ? -W / 2 : W / 2), y: co.y + tm.dy, s: tm.s };
}

export function path(a, b) {
  const p = pos(a),
    q = pos(b),
    d1 = p.s === "l" ? -55 : 55,
    d2 = q.s === "l" ? -55 : 55;
  return `M${p.x} ${p.y}C${p.x + d1} ${p.y} ${q.x + d2} ${q.y} ${q.x} ${q.y}`;
}

export function nameOf(id) {
  const [c, t] = id.split("."),
    co = comp(c);
  return co.name + " " + co.terms.find((x) => x.n === t).lab;
}
