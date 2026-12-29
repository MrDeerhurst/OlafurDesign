import * as THREE from "three";

export function createSolarFlareEffect({
  scene,
  glowSprite,
  sunPosition,
  earthPosition,
}) {
  const count = 760;
  const positions = new Float32Array(count * 3);
  const particlesData = [];

  for (let i = 0; i < count; i++) {
    particlesData.push({
      t: Math.random(),
      speed: 0.85 + Math.random() * 0.55,
      yJitter: (Math.random() - 0.5) * 0.28,
      ySpread: (Math.random() - 0.5) * 0.9,
      zJitter: (Math.random() - 0.5) * 0.28,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xfbbf24,
    map: glowSprite,
    size: 3.3,
    transparent: true,
    opacity: 0.02,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  points.visible = false;
  scene.add(points);

  function setVisible(visible) {
    points.visible = visible;
  }

  function update(dt) {
    if (!points.visible) return;

    for (let i = 0; i < count; i++) {
      const p = particlesData[i];
      p.t += p.speed * dt;
      if (p.t >= 1.0) p.t = 0;

      const spreadScale = 1 - p.t * 0.65;
      positions[i * 3] = THREE.MathUtils.lerp(
        sunPosition.x,
        earthPosition.x,
        p.t,
      );
      positions[i * 3 + 1] =
        THREE.MathUtils.lerp(sunPosition.y, earthPosition.y, p.t) +
        (p.yJitter + p.ySpread) * spreadScale;
      positions[i * 3 + 2] =
        THREE.MathUtils.lerp(sunPosition.z, earthPosition.z, p.t) +
        p.zJitter * spreadScale;
    }

    geometry.attributes.position.needsUpdate = true;
  }

  return {
    points,
    setVisible,
    update,
  };
}
