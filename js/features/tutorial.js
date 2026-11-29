import { ACTS } from "../config/activities.js";
import { $ } from "../core/dom.js";
import { simState } from "../core/state.js";
import { openApp } from "./navigation.js";
import { load, renderAll } from "./simulator.js";

const tutorialSteps = [
  "Welcome! Connect the battery positive terminal (+) to the switch terminal A.",
  "Now connect switch B to Lamp 1 terminal A.",
  "Connect Lamp 1 terminal B to Lamp 2 terminal A.",
  "Complete the loop by connecting Lamp 2 terminal B to battery negative (−). Then turn on the switch.",
];

export function showTutorialStep() {
  $("tutorialText").textContent =
    tutorialSteps[simState.tutorialStep] ||
    "You have built your first series circuit. Try switching it on, then continue exploring!";
  $("tutorialHint").hidden = simState.tutorialStep >= tutorialSteps.length;
}

export function startTutorial() {
  load(0, true);
  openApp(0);
  simState.tutorialStep = 0;
  showTutorialStep();
  $("tutorial").showModal();
}

export function setupTutorial() {
  $("tutorialNext").onclick = () => {
    simState.tutorialStep++;
    if (simState.tutorialStep > tutorialSteps.length) {
      $("tutorial").close();
      return;
    }
    showTutorialStep();
  };
  $("tutorialHint").onclick = () => {
    $("tutorialText").textContent = "Hint: " + ACTS[0].steps[simState.tutorialStep];
    simState.showGuide = true;
    renderAll();
  };
  $("tutorialClose").onclick = () => $("tutorial").close();
  $("tutorialOpen").onclick = startTutorial;
}
