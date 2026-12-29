import * as THREE from "three";

const MAX_EARTH_RING_DISTANCE = 7.5;
const MAX_EARTH_RING_ZOOM = 2.8;
const BASE_RING_SIZE_PX = 314;
const REFERENCE_ZOOM_DISTANCE = 5.5;
const MIN_RING_SIZE_PX = 32;
const MAX_RING_SIZE_PX = 880;

export function createScreenOverlays({
  camera,
  container,
  initialWidth,
  initialHeight,
  labelEarthEl,
  labelSunEl,
  earthRingEl,
  earthPosition,
  sunPosition,
  getLabelsVisible,
}) {
  const projVec = new THREE.Vector3();
  const earthLabelPos = new THREE.Vector3();
  const sunLabelPos = new THREE.Vector3();

  const REFERENCE_VIEWPORT_PX = 690;

  function positionFixedRingAtWorld(
    el,
    centerWorldPos,
    width,
    height,
    maxDistance = MAX_EARTH_RING_DISTANCE,
    maxRingSizePx = MAX_RING_SIZE_PX,
    viewportRefPx = REFERENCE_VIEWPORT_PX,
    maxZoom = MAX_EARTH_RING_ZOOM,
  ) {
    if (!el || !getLabelsVisible()) return;

    const distance = camera.position.distanceTo(centerWorldPos);
    if (distance > maxDistance || distance < maxZoom) {
      el.style.opacity = "0";
      return;
    }

    projVec.copy(centerWorldPos).project(camera);
    if (projVec.z > 1) {
      el.style.opacity = "0";
      return;
    }

    const x = (projVec.x * 0.5 + 0.5) * width;
    const y = (-projVec.y * 0.5 + 0.5) * height;

    const safeWidth = Math.max(width, 1);
    const safeHeight = Math.max(height, 1);
    const viewportMetric = Math.min(safeWidth, safeHeight);
    const viewportScale = viewportMetric / Math.max(viewportRefPx, 1);

    const zoomScale = REFERENCE_ZOOM_DISTANCE / Math.max(distance, 0.1);
    const rawSizePx = BASE_RING_SIZE_PX * zoomScale * viewportScale;
    const sizePx = THREE.MathUtils.clamp(
      rawSizePx,
      MIN_RING_SIZE_PX,
      maxRingSizePx,
    );

    el.style.opacity = "1";
    el.style.width = `${sizePx.toFixed(1)}px`;
    el.style.height = `${sizePx.toFixed(1)}px`;
    el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.style.setProperty("--ring-label-font-size", "10px");
  }

  function positionLabelAtWorld(el, worldPos, width, height) {
    if (!el || !getLabelsVisible()) return;
    projVec.copy(worldPos).project(camera);
    if (projVec.z > 1) {
      el.style.opacity = "0";
      return;
    }
    const x = (projVec.x * 0.5 + 0.5) * width;
    const y = (-projVec.y * 0.5 + 0.5) * height;
    el.style.opacity = "1";
    el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  function update() {
    if (!getLabelsVisible() || !container) return;

    const viewW = container.clientWidth || initialWidth;
    const viewH = container.clientHeight || initialHeight;

    earthLabelPos.copy(earthPosition);
    positionLabelAtWorld(labelEarthEl, earthLabelPos, viewW, viewH);
    positionFixedRingAtWorld(earthRingEl, earthPosition, viewW, viewH);

    sunLabelPos.copy(sunPosition);
    positionLabelAtWorld(labelSunEl, sunLabelPos, viewW, viewH);
  }

  return { update };
}
