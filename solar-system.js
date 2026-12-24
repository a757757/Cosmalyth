import * as THREE from "three";

export const PLANETS = [
  {
    name: "Mercury",
    radius: 0.38,
    distance: 4.5,
    period: 88,
    rotation: 0.004,
    color: "#a69b91",
    mass: "3.30 × 10²³ kg",
    gravity: "3.70 m/s²",
    temperature: "167°C average",
    diameter: "4,879 km",
    moons: "0",
    description: "The smallest planet and the closest to the Sun. Its ancient surface preserves a record of impacts and geological history.",
    features: ["Caloris Basin", "Ancient impact craters", "Extreme temperature variation"]
  },
  {
    name: "Venus",
    radius: 0.65,
    distance: 6.2,
    period: 225,
    rotation: -0.002,
    color: "#d8ad75",
    mass: "4.87 × 10²⁴ kg",
    gravity: "8.87 m/s²",
    temperature: "465°C average",
    diameter: "12,104 km",
    moons: "0",
    description: "A rocky world with an extremely dense carbon dioxide atmosphere and an intense greenhouse effect.",
    features: ["Dense cloud layers", "Runaway greenhouse effect", "Maxwell Montes"]
  },
  {
    name: "Earth",
    radius: 0.72,
    distance: 8.2,
    period: 365.25,
    rotation: 0.012,
    color: "#3988c9",
    mass: "5.97 × 10²⁴ kg",
    gravity: "9.81 m/s²",
    temperature: "15°C average",
    diameter: "12,742 km",
    moons: "1",
    description: "A rocky planet with liquid-water oceans, a protective atmosphere and a complex climate system.",
    features: ["Pacific Ocean", "Himalayas", "Atmosphere and magnetic field"]
  },
  {
    name: "Mars",
    radius: 0.53,
    distance: 10.4,
    period: 687,
    rotation: 0.011,
    color: "#bd6548",
    mass: "6.42 × 10²³ kg",
    gravity: "3.71 m/s²",
    temperature: "-65°C average",
    diameter: "6,779 km",
    moons: "2",
    description: "A cold desert world with enormous volcanoes, ancient river channels and a thin atmosphere.",
    features: ["Olympus Mons", "Valles Marineris", "Polar ice caps"]
  },
  {
    name: "Jupiter",
    radius: 1.65,
    distance: 14.4,
    period: 4333,
    rotation: 0.027,
    color: "#d1a47f",
    mass: "1.90 × 10²⁷ kg",
    gravity: "24.79 m/s²",
    temperature: "-110°C cloud tops",
    diameter: "139,820 km",
    moons: "95+",
    description: "The largest planet in our solar system. Its atmosphere contains enormous cloud bands and long-lived storms.",
    features: ["Great Red Spot", "Galilean moons", "Cloud bands"]
  },
  {
    name: "Saturn",
    radius: 1.38,
    distance: 18.6,
    period: 10759,
    rotation: 0.023,
    color: "#d6c18b",
    mass: "5.68 × 10²⁶ kg",
    gravity: "10.44 m/s²",
    temperature: "-140°C cloud tops",
    diameter: "116,460 km",
    moons: "146+",
    description: "A gas giant famous for its extensive ring system, made mostly of icy particles and rocky debris.",
    features: ["Magnificent rings", "Titan", "Enceladus"]
  },
  {
    name: "Uranus",
    radius: 1.05,
    distance: 22.3,
    period: 30687,
    rotation: -0.016,
    color: "#79c9d2",
    mass: "8.68 × 10²⁵ kg",
    gravity: "8.69 m/s²",
    temperature: "-195°C average",
    diameter: "50,724 km",
    moons: "28",
    description: "An ice giant with an unusual extreme axial tilt, giving it very unusual seasonal patterns.",
    features: ["Extreme axial tilt", "Pale blue atmosphere", "Dark ring system"]
  },
  {
    name: "Neptune",
    radius: 1.02,
    distance: 26,
    period: 60190,
    rotation: 0.018,
    color: "#416edb",
    mass: "1.02 × 10²⁶ kg",
    gravity: "11.15 m/s²",
    temperature: "-200°C average",
    diameter: "49,244 km",
    moons: "16",
    description: "A distant ice giant with powerful winds and a deep blue atmosphere.",
    features: ["Great Dark Spot observations", "Triton", "Powerful atmospheric winds"]
  }
];

function createSurfaceTexture(color, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const base = new THREE.Color(color);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, 512, 256);

  let value = seed;

  function random() {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  }

  for (let i = 0; i < 1600; i++) {
    const x = random() * 512;
    const y = random() * 256;
    const size = 2 + random() * 17;
    const alpha = 0.025 + random() * 0.12;

    ctx.fillStyle = `rgba(${random() > 0.5 ? 255 : 0},${random() > 0.5 ? 255 : 0},${random() > 0.5 ? 255 : 0},${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.5, random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (seed === 5 || seed === 6) {
    for (let y = 0; y < 256; y += 13) {
      ctx.fillStyle = `rgba(90,55,35,${0.12 + random() * 0.18})`;
      ctx.fillRect(0, y, 512, 5 + random() * 7);
    }
  }

  if (seed === 2) {
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 15; i++) {
      ctx.beginPath();
      ctx.ellipse(random() * 512, random() * 256, 25 + random() * 70, 2 + random() * 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class SolarSystem {
  constructor(scene) {
    this.scene = scene;
    this.sunMass = 1;
    this.gravity = 1;
    this.brightness = 1;
    this.planetMass = 1;
    this.time = 0;
    this.speed = 1;
    this.paused = false;
    this.bodies = [];
    this.moons = [];
    this.createStars();
    this.createSun();
    this.createPlanets();
  }

  createStars() {
    const positions = [];
    const count = 7000;

    for (let i = 0; i < count; i++) {
      const radius = 90 + Math.random() * 250;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      );
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xc9e4ff,
      size: 0.12,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true
    });

    this.stars = new THREE.Points(geometry, material);
    this.scene.add(this.stars);
  }

  createSun() {
    const geometry = new THREE.SphereGeometry(2.1, 64, 64);
    const material = new THREE.MeshBasicMaterial({ color: 0xffc66e });

    this.sun = new THREE.Mesh(geometry, material);
    this.scene.add(this.sun);

    const glowMaterial = new THREE.SpriteMaterial({
      map: this.makeGlowTexture(),
      color: 0xffa94d,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.sunGlow = new THREE.Sprite(glowMaterial);
    this.sunGlow.scale.set(12, 12, 1);
    this.scene.add(this.sunGlow);

    this.sunLight = new THREE.PointLight(0xffd19a, 140, 180, 1.4);
    this.sunLight.position.set(0, 0, 0);
    this.scene.add(this.sunLight);
  }

  makeGlowTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);

    gradient.addColorStop(0, "rgba(255,230,180,0.9)");
    gradient.addColorStop(0.25, "rgba(255,170,80,0.3)");
    gradient.addColorStop(1, "rgba(255,100,20,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    return new THREE.CanvasTexture(canvas);
  }

  createPlanets() {
    PLANETS.forEach((data, index) => {
      const geometry = new THREE.SphereGeometry(data.radius, 48, 48);
      const material = new THREE.MeshStandardMaterial({
        map: createSurfaceTexture(data.color, index + 1),
        roughness: 0.95,
        metalness: 0
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData.planetIndex = index;
      mesh.userData.planetName = data.name;
      this.scene.add(mesh);

      const orbit = this.createOrbit(data.distance);

      const body = {
        data,
        mesh,
        orbit,
        angle: Math.random() * Math.PI * 2,
        baseDistance: data.distance
      };

      this.bodies.push(body);
      this.createMoons(body, index);
      this.createPlanetExtras(body, index);
    });
  }

  createOrbit(distance) {
    const points = [];

    for (let i = 0; i <= 256; i++) {
      const angle = (i / 256) * Math.PI * 2;
      points.push(new THREE.Vector3(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance
      ));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: 0x416789,
      transparent: true,
      opacity: 0.19
    });

    const line = new THREE.LineLoop(geometry, material);
    this.scene.add(line);
    return line;
  }

  createPlanetExtras(body, index) {
    if (index === 5) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.5, 96),
        new THREE.MeshBasicMaterial({
          color: 0xd8c69c,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7
        })
      );

      ring.rotation.x = Math.PI / 2.35;
      body.mesh.add(ring);
    }
  }

  createMoons(body, index) {
    const moonCounts = [0, 0, 1, 2, 4, 4, 2, 2];
    const count = moonCounts[index];

    for (let i = 0; i < count; i++) {
      const distance = body.data.radius + 0.5 + i * 0.23;
      const radius = index === 4 && i === 0 ? 0.18 : 0.09;

      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 20, 20),
        new THREE.MeshStandardMaterial({
          color: index === 2 ? 0xc6c3bc : 0xb6bdc8,
          roughness: 1
        })
      );

      body.mesh.add(moon);

      this.moons.push({
        mesh: moon,
        distance,
        angle: Math.random() * Math.PI * 2,
        speed: 0.5 + i * 0.2
      });
    }
  }

  update(delta) {
    if (this.stars) {
      this.stars.rotation.y += delta * 0.0004;
    }

    if (this.paused) return;

    this.time += delta * this.speed;

    this.bodies.forEach((body, index) => {
      const orbitalDays = body.data.period;
      const relativeSpeed = Math.sqrt(this.sunMass * this.gravity);
      const dailyAngle = (Math.PI * 2 / orbitalDays) * 365.25;

      body.angle += dailyAngle * delta * this.speed * 0.16 * relativeSpeed;

      const x = Math.cos(body.angle) * body.baseDistance;
      const z = Math.sin(body.angle) * body.baseDistance;

      body.mesh.position.set(x, 0, z);
      body.mesh.rotation.y += delta * body.data.rotation * 60;
    });

    this.moons.forEach(moon => {
      moon.angle += delta * moon.speed * this.speed * 0.4;
      moon.mesh.position.set(
        Math.cos(moon.angle) * moon.distance,
        Math.sin(moon.angle * 0.5) * 0.08,
        Math.sin(moon.angle) * moon.distance
      );
    });

    this.sun.rotation.y += delta * 0.04;
  }

  setParameters({ sunMass, gravity, brightness, planetMass }) {
    this.sunMass = sunMass;
    this.gravity = gravity;
    this.brightness = brightness;
    this.planetMass = planetMass;

    this.sunLight.intensity = 140 * brightness;
    this.sun.material.color.setHSL(
      0.09,
      0.75,
      Math.min(0.85, 0.55 + brightness * 0.08)
    );

    this.sunGlow.material.opacity = Math.min(1, brightness);
    this.sunGlow.scale.setScalar(12 * (0.8 + brightness * 0.18));
  }

  setPaused(value) {
    this.paused = value;
  }

  setSpeed(value) {
    this.speed = value;
  }

  getObjects() {
    return this.bodies.map(body => body.mesh);
  }

  getPlanet(index) {
    return this.bodies[index] || null;
  }

  reset() {
    this.setParameters({
      sunMass: 1,
      gravity: 1,
      brightness: 1,
      planetMass: 1
    });
    this.time = 0;
    this.speed = 1;
    this.paused = false;
  }
}
