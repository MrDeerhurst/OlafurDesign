import * as THREE from "three";

const HOTSPOT_COLOR = new THREE.Color(0xff1e1e);

export function createCMEEffect({
  scene,
  glowSprite,
  sunPosition,
  earthPosition,
  shieldOffsetFromEarthX,
  magnetosphereMesh = null,
}) {
  const count = 60;
  const positions = new Float32Array(count * 3);
  const particlesData = [];

  for (let i = 0; i < count; i++) {
    const waveIndex = i % 3;
    particlesData.push({
      t: waveIndex / 3 + Math.random() * 0.22,
      speed: 0.07 + Math.random() * 0.05,
      cloudY: (Math.random() - 0.5) * 1.4,
      cloudZ: (Math.random() - 0.5) * 1.4,
      deflectDirY: (Math.random() - 0.5) * 2.2,
      deflectDirZ: (Math.random() - 0.5) * 2.2,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xc084fc,
    map: glowSprite,
    size: 1.4,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  points.visible = false;
  scene.add(points);

  const torusSizer = createTorusSizer(magnetosphereMesh);

  // Capture original torus material values so they can be restored cleanly
  const savedMaterials = new Map();
  const targets = Array.isArray(magnetosphereMesh)
    ? magnetosphereMesh.filter(Boolean)
    : magnetosphereMesh
      ? [magnetosphereMesh]
      : [];

  targets.forEach((obj) => {
    obj.traverse?.((child) => {
      if (
        child.isMesh &&
        child.material &&
        !savedMaterials.has(child.material)
      ) {
        const mat = child.material;
        savedMaterials.set(mat, {
          color: mat.color ? mat.color.clone() : null,
          emissive: mat.emissive ? mat.emissive.clone() : null,
          emissiveIntensity:
            typeof mat.emissiveIntensity === "number"
              ? mat.emissiveIntensity
              : 0,
          uniforms: null,
        });

        // Tighter radius so red concentrates around the impact zone
        const impactUniforms = {
          uCmeImpactCenter: {
            value: new THREE.Vector3(
              earthPosition.x + shieldOffsetFromEarthX,
              sunPosition.y,
              sunPosition.z,
            ),
          },
          uCmeImpactRadius: { value: 1.35 },
          uCmeImpactStrength: { value: 0.0 },
        };
        savedMaterials.get(mat).uniforms = impactUniforms;

        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uCmeImpactCenter = impactUniforms.uCmeImpactCenter;
          shader.uniforms.uCmeImpactRadius = impactUniforms.uCmeImpactRadius;
          shader.uniforms.uCmeImpactStrength =
            impactUniforms.uCmeImpactStrength;

          shader.vertexShader = shader.vertexShader
            .replace(
              "#include <common>",
              `#include <common>
               varying vec3 vCmeWorldPos;`,
            )
            .replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>
               vec4 cmeWorldPosition = modelMatrix * vec4(transformed, 1.0);
               #ifdef USE_INSTANCING
                 cmeWorldPosition = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
               #endif
               vCmeWorldPos = cmeWorldPosition.xyz;`,
            );

          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>
               uniform vec3 uCmeImpactCenter;
               uniform float uCmeImpactRadius;
               uniform float uCmeImpactStrength;
               varying vec3 vCmeWorldPos;`,
            )
            .replace(
              "#include <dithering_fragment>",
              `float distToImpact = distance(vCmeWorldPos, uCmeImpactCenter);
               float hotspotMask = pow(1.0 - smoothstep(0.0, uCmeImpactRadius, distToImpact), 1.6);
               gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.12, 0.1), hotspotMask * uCmeImpactStrength);
               #include <dithering_fragment>`,
            );
        };
        mat.customProgramCacheKey = () => "cme-torus-impact-focused-v2";
        mat.needsUpdate = true;
      }
    });
  });

  function createTorusSizer(targetObj) {
    const entries = [];
    const box = new THREE.Box3();
    const center = new THREE.Vector3();

    targetObj?.traverse?.((child) => {
      if (child.isMesh && child.geometry?.attributes?.position) {
        const posAttr = child.geometry.attributes.position;
        const basePositions = new Float32Array(posAttr.array);

        child.geometry.computeBoundingBox();
        if (child.geometry.boundingBox) {
          child.geometry.boundingBox.getCenter(center);
        } else {
          center.set(0, 0, 0);
        }

        entries.push({
          mesh: child,
          posAttr,
          basePositions,
          center: center.clone(),
        });
      }
    });

    // Scales vertices around each mesh's own center so its position stays fixed
    function applySizeChange(strength) {
      if (entries.length === 0) return;

      const s = THREE.MathUtils.clamp(strength, 0, 1);
      // Slight inward compression as CME impacts; change sign to +0.12 if you want expansion
      const scaleFactor = 1 - 0.12 * s;

      for (const { mesh, posAttr, basePositions, center: c } of entries) {
        const arr = posAttr.array;

        for (let i = 0; i < arr.length; i += 3) {
          arr[i] = c.x + (basePositions[i] - c.x) * scaleFactor;
          arr[i + 1] = c.y + (basePositions[i + 1] - c.y) * scaleFactor;
          arr[i + 2] = c.z + (basePositions[i + 2] - c.z) * scaleFactor;
        }

        posAttr.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
    }

    function resetSize() {
      for (const { mesh, posAttr, basePositions } of entries) {
        posAttr.array.set(basePositions);
        posAttr.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
    }

    return { applySizeChange, resetSize };
  }

  function resetMagnetosphereTint() {
    savedMaterials.forEach((orig, mat) => {
      if (orig.color && mat.color) {
        mat.color.copy(orig.color);
      }
      if (orig.emissive && mat.emissive) {
        mat.emissive.copy(orig.emissive);
        mat.emissiveIntensity = orig.emissiveIntensity;
      }
      if (orig.uniforms) {
        orig.uniforms.uCmeImpactStrength.value = 0.0;
      }
    });
  }

  function updateMagnetosphereTint(
    dt,
    shieldX,
    impactActivity,
    avgImpactY,
    avgImpactZ,
  ) {
    if (savedMaterials.size === 0) return;

    const lerpAlpha = Math.min(4, dt * 16);
    // Stronger when particles are actively hitting, low when only approaching
    const targetStrength = THREE.MathUtils.clamp(
      impactActivity * 1.9,
      5.0,
      3.2,
    );

    savedMaterials.forEach((orig, mat) => {
      // Keep base color untouched or only subtly lifted so red stays focused on the impact zone
      if (orig.color && mat.color) {
        mat.color.lerp(orig.color, lerpAlpha);
      }
      if (orig.emissive && mat.emissive) {
        mat.emissive.lerp(HOTSPOT_COLOR, lerpAlpha * 1.95);
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          Math.max(orig.emissiveIntensity, 0.15 + impactActivity * 1.95),
          lerpAlpha,
        );
      }
      if (orig.uniforms) {
        orig.uniforms.uCmeImpactCenter.value.set(
          shieldX,
          avgImpactY,
          avgImpactZ,
        );
        orig.uniforms.uCmeImpactStrength.value = THREE.MathUtils.lerp(
          orig.uniforms.uCmeImpactStrength.value,
          targetStrength,
          lerpAlpha,
        );
      }
    });
  }

  function setVisible(visible) {
    points.visible = visible;
    if (!visible) {
      resetMagnetosphereTint();
      torusSizer.resetSize();
    }
  }

  function update(dt) {
    if (!points.visible) return;

    const shieldX = earthPosition.x + shieldOffsetFromEarthX;
    let impactingCount = 0;
    let impactYTotal = 0;
    let impactZTotal = 0;

    for (let i = 0; i < count; i++) {
      const p = particlesData[i];
      p.t += p.speed * dt;
      if (p.t >= 1.0) p.t -= 1.0;

      if (p.t < 0.78) {
        const approachProgress = p.t / 0.78;
        const pulse = Math.sin(approachProgress * Math.PI) * 0.16;
        positions[i * 3] = THREE.MathUtils.lerp(
          sunPosition.x,
          shieldX,
          approachProgress,
        );
        positions[i * 3 + 1] = sunPosition.y + p.cloudY * (1 + pulse);
        positions[i * 3 + 2] = sunPosition.z + p.cloudZ * (1 + pulse);
      } else {
        impactingCount += 1;
        const impactProgress = (p.t - 0.78) / 0.22;
        const px =
          shieldX +
          Math.sin(impactProgress * Math.PI) * 0.18 -
          impactProgress * 0.35;
        const py =
          sunPosition.y + p.cloudY + p.deflectDirY * impactProgress * 1.35;
        const pz =
          sunPosition.z + p.cloudZ + p.deflectDirZ * impactProgress * 1.35;

        positions[i * 3] = px;
        positions[i * 3 + 1] = py;
        positions[i * 3 + 2] = pz;

        impactYTotal += py;
        impactZTotal += pz;
      }
    }

    geometry.attributes.position.needsUpdate = true;

    const impactRatio = impactingCount / count;
    const avgImpactY =
      impactingCount > 0 ? impactYTotal / impactingCount : sunPosition.y;
    const avgImpactZ =
      impactingCount > 0 ? impactZTotal / impactingCount : sunPosition.z;
    const sizeStrength = Math.min(1, 0.25 + impactRatio * 0.75);

    updateMagnetosphereTint(dt, shieldX, impactRatio, avgImpactY, avgImpactZ);
    torusSizer.applySizeChange(sizeStrength);
  }

  return {
    points,
    setVisible,
    update,
  };
}
