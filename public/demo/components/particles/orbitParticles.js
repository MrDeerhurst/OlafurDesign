import * as THREE from "three";

export function createOrbitParticles({
  scene,
  glowSprite,
  sunPosition,
  sunRadius,
}) {
  const count = 660;
  const positions = new Float32Array(count * 3);
  const particlesData = [];

  for (let i = 0; i < count; i++) {
    particlesData.push({
      radius: sunRadius + 0.12 + Math.random() * 0.24,
      angle: Math.random() * Math.PI * 2,
      speed: (0.45 + Math.random() * 0.85) * (Math.random() < 0.5 ? 1 : -1),
      tiltX: (Math.random() - 0.5) * Math.PI,
      tiltZ: (Math.random() - 0.5) * Math.PI,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xfbbf24,
    map: glowSprite,
    size: 2,
    transparent: true,
    opacity: 0.03,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  points.visible = true;
  scene.add(points);

  const axisX = new THREE.Vector3(1, 0, 0);
  const axisZ = new THREE.Vector3(0, 0, 1);
  const tempVec = new THREE.Vector3();

  function setVisible(visible) {
    points.visible = visible;
  }

  function update(dt) {
    if (!points.visible) return;

    for (let i = 0; i < count; i++) {
      const p = particlesData[i];
      p.angle += p.speed * dt;

      tempVec.set(
        Math.cos(p.angle) * p.radius,
        0,
        Math.sin(p.angle) * p.radius,
      );
      tempVec.applyAxisAngle(axisX, p.tiltX);
      tempVec.applyAxisAngle(axisZ, p.tiltZ);

      positions[i * 3] = sunPosition.x + tempVec.x;
      positions[i * 3 + 1] = sunPosition.y + tempVec.y;
      positions[i * 3 + 2] = sunPosition.z + tempVec.z;
    }

    geometry.attributes.position.needsUpdate = true;
  }

  return {
    points,
    setVisible,
    update,
  };
}
