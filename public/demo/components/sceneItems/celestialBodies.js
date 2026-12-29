import * as THREE from "three";
import {
  createMarbleTextures,
  createMineralTextures,
  loadRemoteTextures,
} from "../textures.js";

export function createCelestialBodies(scene) {
  const selectableObjects = [];
  const pedestalTopY = 0.6;
  const largeRadius = 2.2;
  const smallRadius = 0.85;

  // Sun
  const marbleTextures = createMarbleTextures();
  const SunSphereGeo = new THREE.SphereGeometry(largeRadius, 64, 64);
  const SunSphereMat = new THREE.MeshPhysicalMaterial({
    map: marbleTextures.map,
    bumpMap: marbleTextures.bumpMap,
    bumpScale: 0.04,
    color: new THREE.Color("#ffffff"),
    emissive: new THREE.Color("#f59e0b"),
    emissiveIntensity: 0.25,
  });
  const SunSphere = new THREE.Mesh(SunSphereGeo, SunSphereMat);
  SunSphere.position.set(-2.4, pedestalTopY + largeRadius, 0);
  SunSphere.castShadow = false;
  SunSphere.receiveShadow = false;
  SunSphere.userData = {
    name: "Sun",
    baseY: pedestalTopY + largeRadius,
    rotSpeed: 0.05,
  };
  scene.add(SunSphere);
  selectableObjects.push(SunSphere);

  const emitterLight = new THREE.PointLight(0x60a5fa, 4.0, 14, 1.5);
  emitterLight.position.copy(SunSphere.position);
  emitterLight.castShadow = true;
  emitterLight.shadow.mapSize.set(2048, 2048);
  emitterLight.intensity = 550;
  scene.add(emitterLight);

  // Earth
  const mineralTextures = createMineralTextures();
  const EarthSphereGeo = new THREE.SphereGeometry(smallRadius, 64, 64);
  const EarthSphereMat = new THREE.MeshPhysicalMaterial({
    map: mineralTextures.map,
    bumpMap: mineralTextures.bumpMap,
    bumpScale: 0.04,
    color: new THREE.Color("#cbd5e1"),
    emissive: new THREE.Color("#38bdf8"),
    emissiveIntensity: 0.08,
  });
  const EarthSphere = new THREE.Mesh(EarthSphereGeo, EarthSphereMat);
  EarthSphere.position.set(3.8, pedestalTopY + largeRadius, 0);
  EarthSphere.castShadow = true;
  EarthSphere.receiveShadow = true;
  EarthSphere.userData = {
    name: "Earth",
    baseY: pedestalTopY + largeRadius,
    rotSpeed: 0.16,
  };
  scene.add(EarthSphere);
  selectableObjects.push(EarthSphere);

  // Magnetosphere Shell
  const magnetosphereGroup = new THREE.Group();
  magnetosphereGroup.position.copy(EarthSphere.position);

  const torusMajorRadius = smallRadius * 1.3;
  const torusTubeRadius = smallRadius * 1.3;
  const magnetosphereGeo = new THREE.TorusGeometry(
    torusMajorRadius,
    torusTubeRadius,
    24,
    72,
  );
  const magnetosphereMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#f5c9ff"),
    emissive: new THREE.Color("#0284c7"),
    emissiveIntensity: 0.12,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const magnetosphereShell = new THREE.Mesh(magnetosphereGeo, magnetosphereMat);
  magnetosphereShell.rotation.x = Math.PI / 2;
  magnetosphereGroup.add(magnetosphereShell);
  scene.add(magnetosphereGroup);

  loadRemoteTextures({
    scene,
    sunMaterial: SunSphereMat,
    earthMaterial: EarthSphereMat,
  });

  const shieldOffsetFromEarthX = -(torusMajorRadius + torusTubeRadius);

  function update(dt, elapsed, currentParticleMode) {
    selectableObjects.forEach((obj) => {
      obj.rotation.y += obj.userData.rotSpeed * dt;
      obj.position.y = obj.userData.baseY;
    });

    magnetosphereGroup.position.copy(EarthSphere.position);
    magnetosphereGroup.rotation.y += 0.04 * dt;
    const pulseBoost =
      currentParticleMode === "none"
        ? 0
        : 0.04 * Math.sin(elapsed * 3.2) + 0.04;
    magnetosphereMat.opacity = 0.14 + pulseBoost;
  }

  return {
    SunSphere,
    EarthSphere,
    selectableObjects,
    magnetosphereGroup,
    largeRadius,
    smallRadius,
    shieldOffsetFromEarthX,
    update,
  };
}
