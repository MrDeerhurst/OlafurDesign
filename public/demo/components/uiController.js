import * as THREE from "three";
import {
  ARTICULITE_CARDS,
  DEFAULT_CAM_POS,
  DEFAULT_TARGET,
  HOVER_INFO,
  INTERACTION_LABELS,
  MODE_DOT_COLORS,
  MODE_TITLES,
  SPACE_WEATHER_MODULE_ORDER,
  SPACE_WEATHER_MODULES,
} from "./spaceWeatherData.js";

import { createWalkthroughController } from "./sceneItems/walkthroughController.js";

export function createUIController({
  solarScene,
  container,
  elements,
  onModeChange,
  onLabelsVisibilityChange,
  onCameraTargetChange,
}) {
  const {
    activeModeLabel,
    modeDot,
    modeButtons,
    resetBtn,
    toggleLabelsBtn,
    toggleLabelsText,
    labelEarthEl,
    labelSunEl,
    labelInteractionEl,
    mobileDropdown,
    mobileModeToggle,
    mobileModeMenu,
  } = elements;

  let currentParticleMode = "none";
  let labelsVisible = true;
  let interactionLabelsActive = false;
  let isMobileMenuOpen = false;
  let hoveredLabelKey = null;
  let hoveredPlanetName = null;
  let isPointerDown = false;
  let isEarthStageActive = false;

  const pointerDownPos = new THREE.Vector2();
  const tempPointerVec = new THREE.Vector2();
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();

  function renderInteractionBox(mode) {
    if (!labelInteractionEl) return;
    if (!interactionLabelsActive) {
      labelInteractionEl.innerHTML = "";
      labelInteractionEl.hidden = true;
      return;
    }

    labelInteractionEl.hidden = false;
    const info = INTERACTION_LABELS[mode] || INTERACTION_LABELS.none;
    const bulletItems = info.bullets.map((item) => `<li>${item}</li>`).join("");
    labelInteractionEl.innerHTML = `
      <div class="scene-description-title">${info.title}</div>
      <ul class="scene-description-list">${bulletItems}</ul>
    `;
  }

  function getActiveHoverKey() {
    if (hoveredLabelKey) return hoveredLabelKey;
    if (hoveredPlanetName === "Sun") return "sun";
    if (hoveredPlanetName === "Earth") return "earth";
    return null;
  }

  function renderHoverBox(key) {
    if (!labelInteractionEl) return;
    if (!interactionLabelsActive) {
      renderInteractionBox(currentParticleMode);
      return;
    }

    const info = HOVER_INFO[key];
    if (!info) {
      renderInteractionBox(currentParticleMode);
      return;
    }

    labelInteractionEl.hidden = false;
    const bulletItems = info.bullets.map((item) => `<li>${item}</li>`).join("");
    labelInteractionEl.innerHTML = `
      <div class="scene-description-title">${info.title}</div>
      <ul class="scene-description-list">${bulletItems}</ul>
    `;
  }

  function syncInteractionBox() {
    if (!interactionLabelsActive) {
      renderInteractionBox(currentParticleMode);
      return;
    }

    const activeKey = getActiveHoverKey();
    if (activeKey) {
      renderHoverBox(activeKey);
    } else {
      renderInteractionBox(currentParticleMode);
    }
  }

  function setLabelsVisibility(visible) {
    labelsVisible = visible;
    if (toggleLabelsBtn) {
      toggleLabelsBtn.setAttribute("aria-pressed", String(visible));
      toggleLabelsBtn.classList.toggle("is-labels-on", visible);
    }
    if (toggleLabelsText) {
      toggleLabelsText.textContent = visible ? "Hide Labels" : "Show Labels";
    }

    [labelEarthEl, labelSunEl].forEach((el) => {
      if (el) {
        el.style.display = visible ? "block" : "none";
      }
    });

    if (onLabelsVisibilityChange) {
      onLabelsVisibilityChange(visible);
    }
  }

  function setMobileMenuOpen(open) {
    isMobileMenuOpen = open;
    if (mobileModeToggle) {
      mobileModeToggle.setAttribute("aria-expanded", String(open));
    }
    if (mobileModeMenu) {
      mobileModeMenu.classList.toggle("is-closed", !open);
    }
  }

  function setParticleMode(mode) {
    currentParticleMode = mode;
    if (activeModeLabel) {
      activeModeLabel.textContent = MODE_TITLES[mode] || "None Active";
    }
    if (modeDot) {
      modeDot.style.backgroundColor = MODE_DOT_COLORS[mode] || "#94a3b8";
    }
    syncInteractionBox();
    solarScene.setModeVisibility(mode);

    modeButtons.forEach((btn) => {
      const isSelected = btn.dataset.mode === mode;
      btn.classList.toggle("is-active", isSelected);
      if (btn.hasAttribute("aria-pressed")) {
        btn.setAttribute("aria-pressed", String(isSelected));
      }
      if (btn.hasAttribute("aria-checked")) {
        btn.setAttribute("aria-checked", String(isSelected));
      }
    });

    setMobileMenuOpen(false);
    if (onModeChange) {
      onModeChange(mode);
    }
  }

  const walkthrough = createWalkthroughController({
    containerEl: document.getElementById("walkthrough-box"),
    titleEl: document.getElementById("walkthrough-title"),
    descriptionEl: document.getElementById("walkthrough-description"),
    contentSlotEl: document.getElementById("walkthrough-content"),
    quizSlotEl: document.getElementById("walkthrough-quiz"),
    backBtnEl: document.getElementById("walkthrough-back-btn"),
    nextBtnEl: document.getElementById("walkthrough-next-btn"),
    collapseBtnEl: document.getElementById("walkthrough-collapse-btn"),
    statusBadgeEl: document.getElementById("walkthrough-status-badge"),
    modulesByKey: SPACE_WEATHER_MODULES,
    moduleOrder: SPACE_WEATHER_MODULE_ORDER,

    onStepViewChange: ({ camPos, target }) => {
      if (camPos && target) {
        solarScene.setWalkthroughCameraView(camPos, target);
      }
    },
    onTriggerEvent: (trigger) => {
      if (trigger?.mode) {
        setParticleMode(trigger.mode);
      }
    },
    onClearEventMode: () => {
      setParticleMode("none");
    },
    onAllModulesComplete: () => {
      setParticleMode("none");
      solarScene.clearWalkthroughCameraView();
      solarScene.setWalkthroughZoomLocked(false);
    },
  });

  function startUnifiedFlow() {
    interactionLabelsActive = false;
    setParticleMode("none");
    solarScene.setWalkthroughZoomLocked(true);
    walkthrough.start();
  }

  function computeFocusViewForObject(obj) {
    const nextTarget = obj.position.clone();
    const offsetDir = solarScene.camera.position
      .clone()
      .sub(solarScene.controls.target)
      .normalize();
    const nextCamPos = obj.position.clone().add(offsetDir.multiplyScalar(4.6));
    nextCamPos.y = Math.max(nextCamPos.y, 1.8);

    return {
      target: nextTarget,
      camPos: nextCamPos,
      transitioning: true,
    };
  }

  function selectObject(obj) {
    if (!obj) return;
    onCameraTargetChange(computeFocusViewForObject(obj));
  }

  function resetView() {
    if (isEarthStageActive && solarScene.EarthSphere) {
      selectObject(solarScene.EarthSphere);
      return;
    }

    onCameraTargetChange({
      target: DEFAULT_TARGET.clone(),
      camPos: DEFAULT_CAM_POS.clone(),
      transitioning: true,
    });
  }

  function bindLabelHover(el, key, targetObj) {
    if (!el) return;

    el.addEventListener("mouseenter", () => {
      hoveredLabelKey = key;
      syncInteractionBox();
    });

    el.addEventListener("mouseleave", () => {
      if (hoveredLabelKey === key) {
        hoveredLabelKey = null;
      }
      syncInteractionBox();
    });

    if (targetObj) {
      el.addEventListener("click", () => {
        selectObject(targetObj);
      });
    }
  }

  function getHoverCursor(hitObj) {
    if (isPointerDown) return "grabbing";
    return hitObj ? "pointer" : "grab";
  }

  function updatePointerFromEvent(e) {
    const rect = solarScene.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function handleViewportChange() {
    const isDesktopViewport =
      window.innerWidth > 1280 ||
      (window.innerWidth > 1180 && window.innerHeight > window.innerWidth);
    if (isDesktopViewport && isMobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }

  function bindEvents() {
    if (toggleLabelsBtn) {
      toggleLabelsBtn.addEventListener("click", () => {
        setLabelsVisibility(!labelsVisible);
      });
    }

    if (mobileModeToggle) {
      mobileModeToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        setMobileMenuOpen(!isMobileMenuOpen);
      });
    }

    document.addEventListener("pointerdown", (e) => {
      if (!isMobileMenuOpen || !mobileDropdown) return;
      if (!mobileDropdown.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    });

    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("orientationchange", handleViewportChange);

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setParticleMode(btn.dataset.mode);
      });
    });

    bindLabelHover(labelSunEl, "sun", solarScene.SunSphere);
    bindLabelHover(labelEarthEl, "earth", solarScene.EarthSphere);

    if (resetBtn) {
      resetBtn.addEventListener("click", resetView);
    }

    solarScene.domElement.addEventListener("pointerdown", (e) => {
      isPointerDown = true;
      pointerDownPos.set(e.clientX, e.clientY);
      solarScene.domElement.style.cursor = "grabbing";
    });

    solarScene.domElement.addEventListener("pointerup", (e) => {
      isPointerDown = false;
      const dist = pointerDownPos.distanceTo(
        tempPointerVec.set(e.clientX, e.clientY),
      );

      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, solarScene.camera);
      const intersects = raycaster.intersectObjects(
        solarScene.selectableObjects,
        false,
      );
      const hitObj = intersects.length > 0 ? intersects[0].object : null;

      solarScene.domElement.style.cursor = getHoverCursor(hitObj);

      if (dist <= 6 && hitObj) {
        if (hitObj.userData?.target === "earth") {
          isEarthStageActive = true;
          selectObject(solarScene.EarthSphere);
        } else {
          selectObject(hitObj);
        }
      }
    });

    window.addEventListener("pointerup", () => {
      isPointerDown = false;
    });

    solarScene.domElement.addEventListener("pointermove", (e) => {
      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, solarScene.camera);
      const intersects = raycaster.intersectObjects(
        solarScene.selectableObjects,
        false,
      );
      const hitObj = intersects.length > 0 ? intersects[0].object : null;
      const nextPlanetName = hitObj?.userData?.name || null;

      solarScene.domElement.style.cursor = getHoverCursor(hitObj);

      if (hoveredPlanetName !== nextPlanetName) {
        hoveredPlanetName = nextPlanetName;
        syncInteractionBox();
      }
    });

    solarScene.domElement.addEventListener("pointerleave", () => {
      isPointerDown = false;
      solarScene.domElement.style.cursor = "grab";
      if (hoveredPlanetName !== null) {
        hoveredPlanetName = null;
        syncInteractionBox();
      }
    });

    if (container) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          solarScene.resize(width, height);
        }
      });
      resizeObserver.observe(container);
    }
  }

  renderInteractionBox(currentParticleMode);
  bindEvents();

  return {
    getMode: () => currentParticleMode,
    getLabelsVisible: () => labelsVisible,
    startUnifiedFlow,
    registerWalkthroughStepRenderer: walkthrough.registerStepRenderer,
  };
}
