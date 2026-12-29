import * as THREE from "three";

export function createRadiationStormEffect({
  scene,
  glowSprite,
  sunPosition,
  earthPosition,
  earthRadius,
}) {
  const count = 860;
  const positions = new Float32Array(count * 3);
  const particlesData = [];

  for (let i = 0; i < count; i++) {
    const toPole = i % 3 === 0;
    const poleSign = i % 6 === 0 ? 1 : -1;
    particlesData.push({
      t: Math.random(),
      speed: 0.24 + Math.random() * 0.2,
      toPole,
      poleSign,
      archLift: 1.0 + Math.random() * 0.05,
      latOffset: Math.random() * 0.8,
      ySpread: (Math.random() - 0.5) * 2.8,
      zSpread: (Math.random() - 0.4) * 5.5,
      xSpread: (Math.random() - 0.5) * 1.4,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x38bdf8,
    map: glowSprite,
    size: 0.16,
    transparent: true,
    opacity: 0.85,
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

      if (p.toPole) {
        const targetX = earthPosition.x - earthRadius * 0.15;
        const targetY = earthPosition.y + p.poleSign * (earthRadius + 0.02);
        const targetZ = earthPosition.z + p.latOffset * 0.45;
        const archCurve = Math.sin(p.t * Math.PI) * p.archLift * p.poleSign;

        positions[i * 3] = THREE.MathUtils.lerp(
          earthPosition.x - 2.5,
          targetX,
          p.t,
        );
        positions[i * 3 + 1] =
          THREE.MathUtils.lerp(sunPosition.y + p.latOffset, targetY, p.t) +
          archCurve;
        positions[i * 3 + 2] =
          THREE.MathUtils.lerp(sunPosition.z + p.zSpread, targetZ, p.t) *
            (1 - p.t * 0.5) +
          targetZ * (p.t * 0.5);
      } else {
        const stopX = THREE.MathUtils.lerp(
          sunPosition.x,
          earthPosition.x,
          0.65,
        );
        positions[i * 3] =
          THREE.MathUtils.lerp(sunPosition.x, stopX, p.t) + p.xSpread * p.t;
        positions[i * 3 + 1] = THREE.MathUtils.lerp(
          sunPosition.y + p.ySpread * 0.9,
          earthPosition.y + p.ySpread,
          p.t,
        );
        positions[i * 3 + 2] = THREE.MathUtils.lerp(
          sunPosition.z + p.zSpread - 1,
          earthPosition.z + p.zSpread * 0.8,
          p.t,
        );
      }
    }

    geometry.attributes.position.needsUpdate = true;
  }

  return {
    points,
    setVisible,
    update,
  };
}
