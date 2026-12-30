import * as THREE from "three";
import { MODE_TINT_CONFIG } from "./spaceWeatherData.js";
import { createGlowSprite } from "./textures.js";
import {
  createSceneEnvironment,
  getResponsiveViewOffsets,
} from "./sceneItems/sceneSetup.js";
import { createCelestialBodies } from "./sceneItems/celestialBodies.js";
import { createScreenOverlays } from "./sceneItems/screenOverlays.js";
import { createOrbitParticles } from "./particles/orbitParticles.js";
import { createRadiationStormEffect } from "./particles/radiationStormEffect.js";
import { createSolarFlareEffect } from "./particles/solarFlareEffect.js";
import { createCMEEffect } from "./particles/cmeEffect.js";
import { createEarthRingSprite } from "./particles/earthRingSprite.js";
import { createEarthTintShell } from "./particles/earthTintShell.js";

export function createSolarScene({
  container,
  initialWidth,
  initialHeight,
  labelEarthEl,
  labelSunEl,
  getMode,
  getLabelsVisible,
  onControlsStart,
  earthRingEl,
}) {
  const { renderer, scene, camera, controls, resize } = createSceneEnvironment({
    container,
    initialWidth,
    initialHeight,
    onControlsStart,
  });

  const bodies = createCelestialBodies(scene);
  const { SunSphere, EarthSphere, selectableObjects, magnetosphereGroup } =
    bodies;

  const earthRingSprite = createEarthRingSprite({
    scene,
    camera,
    earthPosition: EarthSphere.position,
    getLabelsVisible,
    maxDistance: 9.5,
    screenScaleFactor: 0.09,
  });

  // Particle Effects
  const glowSprite = createGlowSprite();

  const orbitEffect = createOrbitParticles({
    scene,
    glowSprite,
    sunPosition: SunSphere.position,
    sunRadius: bodies.largeRadius,
  });

  const radiationEffect = createRadiationStormEffect({
    scene,
    glowSprite,
    sunPosition: SunSphere.position,
    earthPosition: EarthSphere.position,
    earthRadius: bodies.smallRadius,
  });

  const flareEffect = createSolarFlareEffect({
    scene,
    glowSprite,
    sunPosition: SunSphere.position,
    earthPosition: EarthSphere.position,
  });

  const cmeEffect = createCMEEffect({
    scene,
    glowSprite,
    sunPosition: SunSphere.position,
    earthPosition: EarthSphere.position,
    shieldOffsetFromEarthX: bodies.shieldOffsetFromEarthX,
    magnetosphereMesh: magnetosphereGroup,
  });

  const earthTintShell = createEarthTintShell({
    scene,
    earthPosition: EarthSphere.position,
    sunPosition: SunSphere.position,
    earthRadius: bodies.smallRadius,
    radiusMultiplier: 1.08,
    baseOpacity: 0.36,
    tintStrength: 0.99,
    enableSunSide: false,
    enablePoles: false,
    poleStart: 0.45,
  });

  const overlays = createScreenOverlays({
    camera,
    container,
    initialWidth,
    initialHeight,
    labelEarthEl,
    labelSunEl,
    earthRingEl,
    earthPosition: EarthSphere.position,
    sunPosition: SunSphere.position,
    getLabelsVisible,
  });

  function setModeVisibility(mode) {
    radiationEffect.setVisible(mode === "radiation");
    flareEffect.setVisible(mode === "flare");
    cmeEffect.setVisible(mode === "cme");

    const tintCfg = MODE_TINT_CONFIG[mode] || MODE_TINT_CONFIG.none;
    earthTintShell.setOptions(tintCfg);
  }

  const adjustedTarget = new THREE.Vector3();
  const adjustedCamPos = new THREE.Vector3();

  function applyResponsiveViewOffset(target, camPos) {
    const viewW = container?.clientWidth || window.innerWidth;
    const viewH = container?.clientHeight || window.innerHeight;
    const { targetYOffset, camZOffset } = getResponsiveViewOffsets(
      viewW,
      viewH,
    );

    adjustedTarget.copy(target);
    adjustedTarget.y += targetYOffset;

    if (camPos) {
      adjustedCamPos.copy(camPos);
      adjustedCamPos.z += camZOffset;
      return { target: adjustedTarget, camPos: adjustedCamPos };
    }

    return { target: adjustedTarget, camPos: null };
  }

  const clock = new THREE.Clock();

  let walkthroughCamPos = null;
  let walkthroughTarget = null;

  function setWalkthroughZoomLocked(locked) {
    controls.enableZoom = !locked;
    controls.update();
  }

  function setWalkthroughCameraView(camPos, target) {
    walkthroughCamPos = camPos ? camPos.clone() : null;
    walkthroughTarget = target ? target.clone() : null;
  }

  function clearWalkthroughCameraView() {
    walkthroughCamPos = null;
    walkthroughTarget = null;
  }

  function startAnimation({
    getDesiredTarget,
    getDesiredCamPos,
    onCamSettled,
  }) {
    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const currentParticleMode = getMode();

      bodies.update(dt, elapsed, currentParticleMode);

      orbitEffect.update(dt);
      radiationEffect.update(dt);
      flareEffect.update(dt);
      cmeEffect.update(dt);

      const rawTarget = walkthroughTarget || getDesiredTarget();
      const rawCamPos = walkthroughCamPos || getDesiredCamPos();
      const { target: desiredTarget, camPos: desiredCamPos } =
        applyResponsiveViewOffset(rawTarget, rawCamPos);

      controls.target.lerp(desiredTarget, 5 * dt);
      if (desiredCamPos) {
        camera.position.lerp(desiredCamPos, 4 * dt);
        if (
          !walkthroughCamPos &&
          camera.position.distanceTo(desiredCamPos) < 0.05 &&
          controls.target.distanceTo(desiredTarget) < 0.02 &&
          typeof onCamSettled === "function"
        ) {
          onCamSettled();
        }
      }

      controls.update();
      renderer.render(scene, camera);

      earthRingSprite.update();
      earthTintShell.update(dt);
      overlays.update();
    }

    animate();
  }

  return {
    scene,
    camera,
    controls,
    domElement: renderer.domElement,
    selectableObjects,
    SunSphere,
    EarthSphere,
    magnetosphereGroup,
    resize,
    setModeVisibility,
    startAnimation,
    setWalkthroughZoomLocked,
    setWalkthroughCameraView,
    clearWalkthroughCameraView,
  };
}
