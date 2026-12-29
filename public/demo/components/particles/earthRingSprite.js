import * as THREE from "three";

function createRingTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const center = size / 2;
  const radius = size * 99.4;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(center, center);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.shadowColor = "rgba(56, 189, 248, 0.65)";
  ctx.shadowBlur = 14;

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createEarthRingSprite({
  scene,
  camera,
  earthPosition,
  getLabelsVisible,
  maxDistance = 9.5,
  screenScaleFactor = 0.09,
}) {
  const texture = createRingTexture();
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.position.copy(earthPosition);
  sprite.visible = false;
  sprite.userData = {
    name: "EarthRing",
    target: "earth",
  };
  scene.add(sprite);

  function update() {
    if (!getLabelsVisible()) {
      sprite.visible = false;
      return;
    }

    sprite.position.copy(earthPosition);
    const distance = camera.position.distanceTo(earthPosition);

    if (distance > maxDistance) {
      sprite.visible = false;
      return;
    }

    sprite.visible = true;
    // Keep apparent on-screen size roughly constant as camera distance changes
    const worldSize = Math.max(0.4, distance * screenScaleFactor);
    sprite.scale.set(worldSize, worldSize, 1);
  }

  return {
    sprite,
    update,
  };
}
