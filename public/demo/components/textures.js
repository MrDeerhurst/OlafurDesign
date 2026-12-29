import * as THREE from "three";

export function createMarbleTextures() {
  const width = 512;
  const height = 256;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#1e3a8a");
  grad.addColorStop(0.5, "#2563eb");
  grad.addColorStop(1, "#1e40af");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, width, height);

  for (let v = 0; v < 28; v++) {
    ctx.beginPath();
    bCtx.beginPath();
    let y = Math.random() * height;
    ctx.moveTo(0, y);
    bCtx.moveTo(0, y);

    for (let x = 0; x <= width; x += 16) {
      y += Math.sin(x * 0.02 + v) * 8 + (Math.random() - 0.5) * 6;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }

    const isBright = v % 3 === 0;
    ctx.strokeStyle = isBright
      ? "rgba(186, 230, 253, 0.45)"
      : "rgba(15, 23, 42, 0.32)";
    ctx.lineWidth = isBright ? 2.5 : 4;
    ctx.stroke();

    bCtx.strokeStyle = isBright
      ? "rgba(220, 220, 220, 0.4)"
      : "rgba(40, 40, 40, 0.4)";
    bCtx.lineWidth = isBright ? 2.5 : 4;
    bCtx.stroke();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;

  return { map: colorTex, bumpMap: bumpTex };
}

export function createMineralTextures() {
  const width = 512;
  const height = 256;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext("2d");

  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    20,
    width * 0.5,
    height * 0.5,
    width * 0.6,
  );
  grad.addColorStop(0, "#059669");
  grad.addColorStop(0.6, "#047857");
  grad.addColorStop(1, "#064e3b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, width, height);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;

  return { map: colorTex, bumpMap: bumpTex };
}

export function createGlowSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

export function loadRemoteTextures({ scene, sunMaterial, earthMaterial }) {
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");

  loader.load(
    "https://i.imgur.com/QYPfzci.jpeg",
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      sunMaterial.map = texture;
      sunMaterial.needsUpdate = true;
    },
    undefined,
    () => {},
  );

  loader.load(
    "https://i.imgur.com/dSb3Wfx.jpg",
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      earthMaterial.map = texture;
      earthMaterial.needsUpdate = true;
    },
    undefined,
    () => {},
  );
}
