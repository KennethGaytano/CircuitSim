import { simState } from "./core/state.js";
import { initInput2D } from "./features/input2D.js";
import { setupNavigation, show } from "./features/navigation.js";
import { load, setupSimulatorActions } from "./features/simulator.js";
import { restore } from "./features/storage.js";
import { setupTutorial } from "./features/tutorial.js";
import {
  attachThreeButtons,
  attachThreeKeyboardListeners,
  updateViewControls,
} from "./features/three/index.js";

attachThreeKeyboardListeners();
initInput2D();
setupSimulatorActions();
setupNavigation();
setupTutorial();
attachThreeButtons();
restore();
load(simState.cur);
updateViewControls();
show("home");
