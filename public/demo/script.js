import { DEFAULT_TARGET } from "./components/spaceWeatherData.js";
import { createSolarScene } from "./components/solarScene.js";
import { createUIController } from "./components/uiController.js";

const container = document.getElementById("canvas-container");
const initialWidth = container?.clientWidth || 800;
const initialHeight = container?.clientHeight || 550;

const labelEarthEl = document.getElementById("label-earth");
const labelSunEl = document.getElementById("label-sun");
const earthRingEl = document.getElementById("earth-surround-ring");

let desiredTarget = DEFAULT_TARGET.clone();
let desiredCamPos = null;
let isTransitioningCamera = false;
let uiController = null;

const solarScene = createSolarScene({
  container,
  initialWidth,
  initialHeight,
  labelEarthEl,
  labelSunEl,
  earthRingEl,
  getMode: () => (uiController ? uiController.getMode() : "none"),
  getLabelsVisible: () =>
    uiController ? uiController.getLabelsVisible() : true,
  onControlsStart: () => {
    desiredCamPos = null;
  },
});

uiController = createUIController({
  solarScene,
  container,
  elements: {
    activeModeLabel: document.getElementById("active-mode-label"),
    modeDot: document.getElementById("mode-dot"),
    modeButtons: document.querySelectorAll(".mode-btn"),
    resetBtn: document.getElementById("reset-btn"),
    toggleLabelsBtn: document.getElementById("toggle-labels-btn"),
    toggleLabelsText: document.getElementById("toggle-labels-text"),
    labelEarthEl,
    labelSunEl,
    labelInteractionEl: document.getElementById("label-interaction"),
    mobileDropdown: document.getElementById("mobile-mode-dropdown"),
    mobileModeToggle: document.getElementById("mobile-mode-toggle"),
    mobileModeMenu: document.getElementById("mobile-mode-menu"),
  },
  onCameraTargetChange: ({ target, camPos, transitioning }) => {
    desiredTarget = target;
    desiredCamPos = camPos;
    isTransitioningCamera = transitioning;
  },
});

solarScene.startAnimation({
  getDesiredTarget: () => desiredTarget,
  getDesiredCamPos: () => (isTransitioningCamera ? desiredCamPos : null),
  onCamSettled: () => {
    desiredCamPos = null;
    isTransitioningCamera = false;
  },
});

function startFlow() {
  if (uiController) {
    uiController.startUnifiedFlow();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startFlow);
} else {
  startFlow();
}
