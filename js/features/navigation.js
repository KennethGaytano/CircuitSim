import { ACTS, activityCount } from "../config/activities.js";
import { ico } from "../config/icons.js";
import { $ } from "../core/dom.js";
import { simState } from "../core/state.js";
import { openSavedBuildMode } from "./builder/index.js";
import { load } from "./simulator.js";
import { clearSavedProgress, persist } from "./storage.js";
import { render3D, resize3D } from "./three/index.js";
import { threeState } from "./three/state.js";

export function show(view, focusId) {
  ["home", "menu", "app", "builder"].forEach((v) => ($(v).hidden = v !== view));
  window.scrollTo(0, 0);
  if (focusId) $(focusId).focus({ preventScroll: true });
}

export function openApp(i) {
  if (i !== simState.cur) load(i);
  simState.started = true;
  persist();
  show("app", "appTitle");
  if (threeState.view3D) {
    resize3D();
    render3D();
  }
}

export function openMenu() {
  [...$("list").children, ...$("moreList").children].forEach((li) => {
    const activityIndex = Number(li.dataset.activityIndex);
    li.firstChild.classList.toggle("done", simState.solved.has(activityIndex));
    li.firstChild.setAttribute(
      "aria-label",
      `${ACTS[activityIndex].title}${simState.solved.has(activityIndex) ? ", completed" : ""}`,
    );
  });
  $("progress").textContent = simState.solved.size
    ? `${simState.solved.size} of ${activityCount()} activities completed`
    : "Start with any activity.";
  $("progressDetail").textContent = simState.solved.size
    ? `Completed ${simState.solved.size} of ${activityCount()} activities. ${activityCount() - simState.solved.size} left to explore.`
    : "Your completed activities will appear here and be saved on this device.";
  $("resume").hidden = !simState.started;
  show("menu", "menuTitle");
}

export function clearProgress() {
  clearSavedProgress();
  load(0, true);
  openMenu();
}

export function setupNavigation() {
  ACTS.forEach((a, i) => {
    const html = `${ico(i)}<div><strong>${i + 1}. ${a.title}</strong><span>${a.goal}</span></div>`;
    const li = document.createElement("li"),
      b = document.createElement("button");
    b.innerHTML = html;
    b.onclick = () => openApp(i);
    li.dataset.activityIndex = String(i);
    li.appendChild(b);
    $(i < 3 ? "list" : "moreList").appendChild(li);
    if (i < 3) {
      const f = document.createElement("li"),
        fb = document.createElement("button");
      fb.innerHTML = html;
      fb.onclick = () => openApp(i);
      f.appendChild(fb);
      $("feat").appendChild(f);
    }
  });
  $("start").onclick = openMenu;
  $("trySimulator").onclick = () => openApp(0);
  $("resume").onclick = () => openApp(simState.cur);
  $("menuBtn").onclick = openMenu;
  $("homeBtn").onclick = () => show("home", "homeTitle");
  $("clearProgress").onclick = clearProgress;
  $("buildModeOpen").onclick = () => openSavedBuildMode(simState.cur);
}
