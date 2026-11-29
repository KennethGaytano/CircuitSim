import { ACTS, activityCount } from "../config/activities.js";
import { SAVE_KEY } from "../config/constants.js";
import { simState } from "../core/state.js";

export function persist() {
  try {
    if (simState.cur >= 0 && ACTS[simState.cur])
      simState.snapshots[simState.cur] = {
        wires: simState.wires.map((w) => [...w]),
        state: { ...simState.state },
      };
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 1,
        current: simState.cur,
        started: simState.started,
        solved: [...simState.solved],
        snapshots: simState.snapshots,
      }),
    );
  } catch (_) {}
}

export function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (!d || d.version !== 1) return;
    if (
      Number.isInteger(d.current) &&
      d.current >= 0 &&
      d.current < ACTS.length
    )
      simState.cur = d.current;
    simState.started = !!d.started;
    if (Array.isArray(d.solved))
      simState.solved = new Set(
        d.solved.filter(
          (i) => Number.isInteger(i) && i >= 0 && i < activityCount(),
        ),
      );
    if (d.snapshots && typeof d.snapshots === "object")
      simState.snapshots = d.snapshots;
  } catch (_) {}
}

export function clearSavedProgress() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (_) {}
  simState.snapshots = {};
  simState.solved.clear();
  simState.started = false;
}
