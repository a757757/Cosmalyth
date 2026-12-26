import * as THREE from "three";

export function createStarEffects(starConfig) {
  const group = new THREE.Group();
  const radius = starConfig.size || 2;

  const coreMaterial = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      base: {
        value: new THREE.Color(starConfig.color || 0xffbb66)
      }
    },

    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;

        gl_Position =
          projectionMatrix *
          modelViewMatrix *
          vec4(position, 1.0);
      }
    `,

    fragmentShader: `
      uniform float time;
      uniform vec3 base;

      varying vec3 vNormal;
      varying vec3 vPosition;

      float noise(vec3 p) {
        return
          sin(p.x * 3.1 + time * 0.7) *
          sin(p.y * 4.2 - time * 0.5) *
          sin(p.z * 3.7 + time * 0.4);
      }

      void main() {
        float n = noise(normalize(vPosition) * 3.0);

        float bands =
          0.5 +
          0.5 * sin(vPosition.y * 8.0 + n * 2.0 + time * 1.4);

        vec3 hot = mix(
          base * 0.65,
          vec3(1.0, 0.82, 0.48),
          bands * 0.7
        );

        gl_FragColor = vec4(hot, 1.0);
      }
    `
  });

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    coreMaterial
  );

  group.add(core);

  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.22, 48, 48),
    new THREE.MeshBasicMaterial({
      color: starConfig.color || 0xffaa55,
      transparent: true,
      opacity: 0.13,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  group.add(corona);

  const outerGlow = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.55, 40, 40),
    new THREE.MeshBasicMaterial({
      color: starConfig.color || 0xffaa55,
      transparent: true,
      opacity: 0.045,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  group.add(outerGlow);

  const light = new THREE.PointLight(
    starConfig.color || 0xffd19a,
    1800,
    0,
    1.4
  );

  group.add(light);

  return {
    group,
    core,
    corona,
    outerGlow,

    update(time) {
      coreMaterial.uniforms.time.value = time;

      corona.rotation.y = time * 0.035;
      outerGlow.rotation.x = time * 0.012;

      const pulse = 1 + Math.sin(time * 1.7) * 0.018;
      corona.scale.setScalar(pulse);
    },

    dispose() {
      core.geometry.dispose();
      core.material.dispose();

      corona.geometry.dispose();
      corona.material.dispose();

      outerGlow.geometry.dispose();
      outerGlow.material.dispose();
    }
  };
}
