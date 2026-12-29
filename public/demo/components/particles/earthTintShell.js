import * as THREE from "three";

export function createEarthTintShell({
  scene,
  earthPosition,
  sunPosition,
  earthRadius,
  radiusMultiplier = 1.08,
  baseOpacity = 0.08,
  tintStrength = 0.65,
  enableSunSide = true,
  enablePoles = true,
  poleStart = 0.62,
}) {
  const shellRadius = earthRadius * radiusMultiplier;
  const geometry = new THREE.SphereGeometry(shellRadius, 48, 48);

  const initialSunSide = enableSunSide ? 1.0 : 0.0;
  const initialPoles = enablePoles ? 1.0 : 0.0;

  const uniforms = {
    uSunDir: { value: new THREE.Vector3(1, 0, 0) },
    uBaseColor: { value: new THREE.Color("#7dd3fc") },
    uRedColor: { value: new THREE.Color("#ff2a2a") },
    uBaseOpacity: { value: baseOpacity },
    uTintStrength: { value: tintStrength },
    uSunSideAmount: { value: initialSunSide },
    uPolesAmount: { value: initialPoles },
    uPoleStart: { value: poleStart },
  };

  const material = new THREE.MeshBasicMaterial({
    color: uniforms.uBaseColor.value,
    transparent: true,
    opacity: baseOpacity,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = uniforms.uSunDir;
    shader.uniforms.uBaseColor = uniforms.uBaseColor;
    shader.uniforms.uRedColor = uniforms.uRedColor;
    shader.uniforms.uBaseOpacity = uniforms.uBaseOpacity;
    shader.uniforms.uTintStrength = uniforms.uTintStrength;
    shader.uniforms.uSunSideAmount = uniforms.uSunSideAmount;
    shader.uniforms.uPolesAmount = uniforms.uPolesAmount;
    shader.uniforms.uPoleStart = uniforms.uPoleStart;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vLocalPos;
        varying vec3 vWorldNormalDir;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vLocalPos = position;
        vWorldNormalDir = normalize(mat3(modelMatrix) * normal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uSunDir;
        uniform vec3 uBaseColor;
        uniform vec3 uRedColor;
        uniform float uBaseOpacity;
        uniform float uTintStrength;
        uniform float uSunSideAmount;
        uniform float uPolesAmount;
        uniform float uPoleStart;
        varying vec3 vLocalPos;
        varying vec3 vWorldNormalDir;`,
      )
      .replace(
        "#include <dithering_fragment>",
        `vec3 nWorld = normalize(vWorldNormalDir);
        vec3 nLocal = normalize(vLocalPos);

        float sunFacing = pow(max(dot(nWorld, normalize(uSunDir)), 0.0), 0.7) * uSunSideAmount;
        float polarMask = smoothstep(uPoleStart, 1.0, abs(nLocal.y)) * uPolesAmount;

        float redMask = clamp(max(sunFacing, polarMask) * uTintStrength, 0.0, 1.0);
        vec3 finalRgb = mix(uBaseColor, uRedColor, redMask);
        float finalAlpha = clamp(uBaseOpacity + redMask * 0.28, 0.0, 0.85);

        gl_FragColor = vec4(finalRgb, finalAlpha);
        #include <dithering_fragment>`,
      );
  };

  material.customProgramCacheKey = () => "earth-sun-polar-red-tint-v2";

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(earthPosition);
  scene.add(mesh);

  const toSun = new THREE.Vector3();

  let targetSunSide = initialSunSide;
  let targetPoles = initialPoles;

  function setOptions({
    enableSunSide: nextSun,
    enablePoles: nextPoles,
    poleStart: nextPoleStart,
    tintStrength: nextStrength,
  } = {}) {
    if (typeof nextSun === "boolean") targetSunSide = nextSun ? 1.0 : 0.0;
    if (typeof nextPoles === "boolean") targetPoles = nextPoles ? 1.0 : 0.0;
    if (typeof nextPoleStart === "number") {
      uniforms.uPoleStart.value = nextPoleStart;
    }
    if (typeof nextStrength === "number") {
      uniforms.uTintStrength.value = nextStrength;
    }
  }

  function update(dt = 0.016) {
    mesh.position.copy(earthPosition);
    toSun.subVectors(sunPosition, earthPosition);
    if (toSun.lengthSq() > 0.000001) {
      uniforms.uSunDir.value.copy(toSun).normalize();
    }

    const blend = 1 - Math.exp(-8 * dt);
    uniforms.uSunSideAmount.value +=
      (targetSunSide - uniforms.uSunSideAmount.value) * blend;
    uniforms.uPolesAmount.value +=
      (targetPoles - uniforms.uPolesAmount.value) * blend;
  }

  return {
    mesh,
    update,
    setOptions,
  };
}
