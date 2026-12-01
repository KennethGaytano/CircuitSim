import { ACTS } from "../config/activities.js";
import { CX } from "../config/constants.js";
import { simState } from "../core/state.js";
import { terminalPosition2D, wirePath2D } from "./component2D.js";

export const comp = (id) => ACTS[simState.cur].comps.find((c) => c.id === id);

export function pos(id) {
  const [c, t] = id.split(".");
  const co = comp(c);
  return terminalPosition2D(co, t, CX, co.y);
}

export function path(a, b) {
  return wirePath2D(pos(a), pos(b));
}

export function nameOf(id) {
  const [c, t] = id.split("."),
    co = comp(c);
  return co.name + " " + co.terms.find((x) => x.n === t).lab;
}
