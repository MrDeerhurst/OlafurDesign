import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DEFAULT_CAM_POS, DEFAULT_TARGET } from "../spaceWeatherData.js";

export function getResponsiveViewOffsets(
  width = window.innerWidth,
  height = window.innerHeight,
) {
  const safeW = Math.max(width || 0, 1);
  const safeH = Math.max(height || 0, 1);
  const isPortrait = safeH >= safeW;
  const minDim = Math.min(safeW, safeH);
  const maxDim = Math.max(safeW, safeH);

  const isPhone = minDim < 640;
  const isTablet = !isPhone && maxDim <= 1280;

  if (isPhone && isPortrait) {
    return {
      profile: "phone-portrait",
      targetYOffset: -1.6,
      camZOffset: 3.2,
    };
  }
  if (isPhone && !isPortrait) {
    return {
      profile: "phone-landscape",
      targetYOffset: -0.7,
      camZOffset: 1.5,
    };
  }
  if (isTablet && isPortrait) {
    return {
      profile: "tablet-portrait",
      targetYOffset: -1.15,
      camZOffset: 2.2,
    };
  }
  if (isTablet && !isPortrait) {
    return {
      profile: "tablet-landscape",
      targetYOffset: -0.4,
      camZOffset: 0.9,
    };
  }

  return {
    profile: "desktop",
    targetYOffset: 0,
    camZOffset: 0,
  };
}

export function createSceneEnvironment({
  container,
  initialWidth,
  initialHeight,
  onControlsStart,
}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  if (container) {
    container.appendChild(renderer.domElement);
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0d12");

  // Starfield
  const starCount = 6000;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 4000;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 4000;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4000;
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3),
  );
  const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 3,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  // Camera & Controls
  const camera = new THREE.PerspectiveCamera(
    42,
    initialWidth / initialHeight,
    0.1,
    10000,
  );

  const { targetYOffset, camZOffset } = getResponsiveViewOffsets(
    initialWidth || window.innerWidth,
    initialHeight || window.innerHeight,
  );
  const initialCamPos = DEFAULT_CAM_POS.clone();
  const initialTarget = DEFAULT_TARGET.clone();
  initialTarget.y += targetYOffset;
  initialCamPos.z += camZOffset;

  camera.position.copy(initialCamPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.copy(initialTarget);
  controls.minDistance = 2.6;
  controls.maxDistance = 20;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;

  controls.addEventListener("start", () => {
    if (onControlsStart) {
      onControlsStart();
    }
  });

  // Studio Lighting
  const ambientLight = new THREE.AmbientLight("#b8c7e0", 0.35);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight("#c4d9ff", "#161b26", 0.55);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight("#fff5e8", 2.0);
  keyLight.position.set(5, 8, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.camera.left = -7;
  keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight("#5aa9ff", 1.4);
  rimLight.position.set(-6, 5, -6);
  scene.add(rimLight);

  const gridHelper = new THREE.GridHelper(32, 32, "#243044", "#161c27");
  gridHelper.position.y = 0.005;
  scene.add(gridHelper);

  function resize(width, height) {
    if (width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  return {
    renderer,
    scene,
    camera,
    controls,
    resize,
  };
}
