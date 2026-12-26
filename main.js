
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { planets as solarPlanets, missions, cosmicFacts } from "./data.js";
import { exoplanetSystems } from "./exoplanet-data.js";

// ------------------------------------------------------
// COSMALYTH - MULTI-SYSTEM 3D EXPLORER
// ------------------------------------------------------

const space = document.querySelector("#space");

if (!space) {
  throw new Error("COSMALYTH: #space container was not found.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02030a);
scene.fog = new THREE.FogExp2(0x02030a, 0.00045);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 1500);
camera.position.set(0, 90, 155);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
space.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 3;
controls.maxDistance = 500;

scene.add(new THREE.AmbientLight(0x71809e, 0.55));

const fillLight = new THREE.DirectionalLight(0x9ebcff, 0.35);
fillLight.position.set(-30, 40, 25);
scene.add(fillLight);

// ------------------------------------------------------
// STATE
// ------------------------------------------------------

let currentSystem = "solar";
let selected = "star";
let activePlanets = [];
let planetMeshes = {};
let orbitLines = {};
let activeStar = null;
let starGlow = null;
let starRings = [];
let systemGroup = new THREE.Group();

let elapsed = 0;
let speed = 1;
let paused = false;
let showOrbits = true;

let massMultiplier = 1;
let gravityMultiplier = 1;
let radiusMultiplier = 1;

const discovered = new Set();

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();

const SYSTEM_NAMES = {
  solar: "SOLAR SYSTEM",
  proxima: "PROXIMA CENTAURI",
  trappist: "TRAPPIST-1",
  kepler: "KEPLER-186"
};

// ------------------------------------------------------
// SMALL UTILITIES
// ------------------------------------------------------

function element(id) {
  return document.getElementById(id);
}

function clearGroup(group) {
  group.traverse(object => {
    if (object.geometry) object.geometry.dispose();

    if (object.material) {
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach(material => {
        if (material.map) material.map.dispose();
        material.dispose();
      });
    }
  });

  scene.remove(group);
}

function seededNumber(text) {
  let hash = 0;

  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }

  return Math.abs(hash);
}

function seededRandom(seed) {
  let value = seed || 1;

  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

// ------------------------------------------------------
// PROCEDURAL PLANET TEXTURES
// ------------------------------------------------------

function makePlanetTexture(planet) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const random = seededRandom(seededNumber(planet.id));

  const base = new THREE.Color(planet.color || 0x888888);
  const baseCSS = `#${base.getHexString()}`;

  ctx.fillStyle = baseCSS;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const isGasGiant =
    /jupiter|saturn/i.test(planet.id) ||
    /gas giant/i.test(planet.type || "");

  if (isGasGiant) {
    for (let y = 0; y < 256; y += 8 + random() * 15) {
      const light = random() > 0.5;
      ctx.fillStyle = light
        ? "rgba(255,230,190,0.25)"
        : "rgba(35,20,15,0.20)";

      ctx.fillRect(0, y, 512, 4 + random() * 12);
    }

    for (let i = 0; i < 18; i++) {
      const x = random() * 512;
      const y = random() * 256;

      ctx.beginPath();
      ctx.ellipse(x, y, 10 + random() * 35, 4 + random() * 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,220,180,0.22)";
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 1700; i++) {
      const x = random() * 512;
      const y = random() * 256;
      const radius = 1 + random() * 9;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);

      ctx.fillStyle = random() > 0.5
        ? "rgba(255,255,255,0.10)"
        : "rgba(0,0,0,0.13)";

      ctx.fill();
    }

    // Broad surface regions
    for (let i = 0; i < 30; i++) {
      const x = random() * 512;
      const y = random() * 256;

      ctx.beginPath();
      ctx.ellipse(
        x, y,
        10 + random() * 45,
        5 + random() * 22,
        random() * Math.PI,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = random() > 0.5
        ? "rgba(220,210,190,0.17)"
        : "rgba(20,15,15,0.16)";

      ctx.fill();
    }
  }

  // Soft polar shading
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "rgba(0,0,0,0.35)");
  gradient.addColorStop(0.5, "rgba(0,0,0,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.35)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  return texture;
}

// ------------------------------------------------------
// PROCEDURAL STAR TEXTURES
// ------------------------------------------------------

function makeStarTexture(color, seedText) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const random = seededRandom(seededNumber(seedText));
  const colour = new THREE.Color(color);
  const rgb = `rgb(${Math.round(colour.r * 255)},${Math.round(colour.g * 255)},${Math.round(colour.b * 255)})`;

  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "#16070a");
  gradient.addColorStop(0.5, rgb);
  gradient.addColorStop(1, "#21090a");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 2600; i++) {
    const x = random() * 512;
    const y = random() * 256;
    const r = 1 + random() * 5;

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = random() > 0.5
      ? "rgba(255,245,205,0.18)"
      : "rgba(35,0,0,0.24)";
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);

  gradient.addColorStop(0, "rgba(255,255,255,0.9)");
  gradient.addColorStop(0.15, "rgba(255,220,160,0.5)");
  gradient.addColorStop(0.45, "rgba(255,120,50,0.18)");
  gradient.addColorStop(1, "rgba(255,80,30,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

// ------------------------------------------------------
// STAR CREATION
// ------------------------------------------------------

function createStar(starData, systemKey) {
  const group = new THREE.Group();

  const starColour = starData.color || 0xffc36b;
  const starSize = starData.size || 2.8;

  const texture = makeStarTexture(starColour, systemKey);

  const coreMaterial = new THREE.MeshBasicMaterial({
    map: texture,
    color: 0xffffff
  });

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(starSize, 72, 72),
    coreMaterial
  );

  core.userData.isStar = true;
  group.add(core);

  // Outer translucent corona
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(starSize * 1.18, 48, 48),
    new THREE.MeshBasicMaterial({
      color: starColour,
      transparent: true,
      opacity: 0.13,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  group.add(corona);

  // Large radial glow
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: starColour,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  glow.scale.set(starSize * 7, starSize * 7, 1);
  group.add(glow);

  // Different stars get different surrounding structures.
  const ringCount = systemKey === "solar" ? 3 : systemKey === "trappist" ? 2 : 1;

  for (let i = 0; i < ringCount; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(
        starSize * (1.35 + i * 0.19),
        starSize * 0.018,
        8,
        120
      ),
      new THREE.MeshBasicMaterial({
        color: starColour,
        transparent: true,
        opacity: 0.22 - i * 0.04,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    ring.rotation.x = 0.5 + i * 0.65;
    ring.rotation.y = 0.3 + i * 0.45;
    group.add(ring);
    starRings.push(ring);
  }

  const light = new THREE.PointLight(starColour, 180, 0, 1.3);
  group.add(light);

  group.userData.core = core;
  group.userData.corona = corona;
  group.userData.glow = glow;
  group.userData.light = light;
  group.userData.baseSize = starSize;

  return group;
}

// ------------------------------------------------------
// ORBIT DISPLAY SCALE
// ------------------------------------------------------

function getDisplayOrbitRadius(planet, index, systemKey, systemPlanets) {
  if (systemKey === "solar") {
    // Compressed Solar System display scale.
    return 4.5 + planet.distance * 2.4;
  }

  // Exoplanet systems are deliberately spread out for visibility.
  // This is not a scale-accurate astronomical distance map.
  const smallest = Math.min(...systemPlanets.map(p => p.distance));
  const ratio = Math.sqrt(planet.distance / smallest);

  return 5 + (ratio - 1) * 5.2;
}

function makeOrbit(radius, inclination, colour) {
  const points = [];
  const tilt = THREE.MathUtils.degToRad(inclination || 0);

  for (let i = 0; i <= 256; i++) {
    const angle = (i / 256) * Math.PI * 2;

    points.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * Math.sin(tilt) * radius,
      Math.sin(angle) * Math.cos(tilt) * radius
    ));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);

  const line = new THREE.LineLoop(
    geometry,
    new THREE.LineBasicMaterial({
      color: colour || 0x657da9,
      transparent: true,
      opacity: 0.38
    })
  );

  return line;
}

// ------------------------------------------------------
// PLANET CREATION
// ------------------------------------------------------

function createPlanet(planet, index, systemKey, systemPlanets) {
  const group = new THREE.Group();

  const orbitRadius = getDisplayOrbitRadius(
    planet,
    index,
    systemKey,
    systemPlanets
  );

  // Planet sizes are exaggerated slightly for readability.
  const displaySize = Math.max(
    systemKey === "solar" ? 0.42 : 0.48,
    planet.size * (systemKey === "solar" ? 1.8 : 2.5)
  );

  const texture = makePlanetTexture(planet);

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.01
  });

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(displaySize, 48, 48),
    material
  );

  sphere.userData.planetId = planet.id;
  sphere.userData.isPlanet = true;
  group.add(sphere);

  // Saturn's rings
  if (planet.id === "saturn") {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(displaySize * 1.45, displaySize * 2.7, 120),
      new THREE.MeshStandardMaterial({
        color: 0xc8b58d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        roughness: 0.95
      })
    );

    ring.rotation.x = Math.PI / 2.25;
    group.add(ring);
  }

  // Earth atmospheric shell
  if (planet.id === "earth") {
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(displaySize * 1.14, 40, 40),
      new THREE.MeshBasicMaterial({
        color: 0x5aaeff,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    group.add(atmosphere);
  }

  // Subtle atmospheric glow for exoplanets (illustrative only)
  if (systemKey !== "solar") {
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(displaySize * 1.08, 32, 32),
      new THREE.MeshBasicMaterial({
        color: planet.color || 0x9b9b9b,
        transparent: true,
        opacity: 0.09,
        side: THREE.BackSide,
        depthWrite: false
      })
    );

    group.add(glow);
  }

  const orbitColour = systemKey === "solar"
    ? 0x657da9
    : systemKey === "trappist"
      ? 0x9a625c
      : 0x827b9d;

  const orbit = makeOrbit(
    orbitRadius,
    planet.inclination || 0,
    orbitColour
  );

  systemGroup.add(orbit);
  orbitLines[planet.id] = orbit;

  group.userData.orbitRadius = orbitRadius;
  group.userData.orbitAngle = index * 1.7;
  group.userData.planet = planet;
  group.userData.index = index;

  systemGroup.add(group);
  planetMeshes[planet.id] = sphere;

  return group;
}

// ------------------------------------------------------
// SYSTEM DATA
// ------------------------------------------------------

function getSystemData(key) {
  if (key === "solar") {
    return {
      id: "solar",
      name: "Solar System",
      subtitle: "Our home planetary system",
      distance: "Our local planetary system",
      star: {
        name: "The Sun",
        color: 0xffbd55,
        size: 2.8,
        mass: 1,
        radius: 1,
        temperature: "About 5,778 K"
      },
      planets: solarPlanets,
      note: "The Solar System is displayed using compressed distances and enlarged planet sizes."
    };
  }

  return exoplanetSystems[key];
}

// ------------------------------------------------------
// SYSTEM BUILDER
// ------------------------------------------------------

function buildSystem(key) {
  const data = getSystemData(key);

  if (!data || !Array.isArray(data.planets)) {
    console.error("COSMALYTH: Could not load system:", key);
    return;
  }

  clearGroup(systemGroup);

  systemGroup = new THREE.Group();
  scene.add(systemGroup);

  currentSystem = key;
  selected = "star";
  elapsed = 0;

  planetMeshes = {};
  orbitLines = {};
  starRings = [];

  activePlanets = data.planets;

  const starGroup = createStar(data.star, key);
  systemGroup.add(starGroup);

  activeStar = starGroup.userData.core;
  starGlow = starGroup.userData.glow;
  systemGroup.userData.starGroup = starGroup;
  systemGroup.userData.starData = data.star;

  // A local light illuminates planets in this system.
  const light = new THREE.PointLight(
    data.star.color || 0xffbd55,
    220,
    0,
    1.5
  );

  light.position.set(0, 0, 0);
  systemGroup.add(light);

  const planetGroups = [];

  data.planets.forEach((planet, index) => {
    const group = createPlanet(planet, index, key, data.planets);
    planetGroups.push(group);
  });

  systemGroup.userData.planetGroups = planetGroups;
  systemGroup.userData.data = data;

  buildPlanetPicker();
  buildSystemSelector();
  updatePlanetPanel("star");
  updateMissions();
  updatePhysicsLabels();

  const heading = document.querySelector(".scene-heading .eyebrow");
  if (heading) {
    heading.textContent = `DEEP SPACE / ${SYSTEM_NAMES[key]}`;
  }

  focusEntireSystem();
}

// ------------------------------------------------------
// SYSTEM SELECTOR
// ------------------------------------------------------

function buildSystemSelector() {
  let selector = element("cosmalyth-system-switcher");

  if (!selector) {
    selector = document.createElement("div");
    selector.id = "cosmalyth-system-switcher";

    const sceneControls = document.querySelector(".scene-controls");

    if (sceneControls) {
      sceneControls.insertAdjacentElement("afterend", selector);
    } else {
      space.parentElement.appendChild(selector);
    }
  }

  selector.innerHTML = "";

  const options = [
    ["solar", "☀ Solar System"],
    ["proxima", "🔴 Proxima"],
    ["trappist", "✦ TRAPPIST-1"],
    ["kepler", "✧ Kepler-186"]
  ];

  Object.assign(selector.style, {
    display: "flex",
    flexWrap: "wrap",
    gap: "7px",
    padding: "8px 10px",
    position: "relative",
    zIndex: "5"
  });

  options.forEach(([key, label]) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.dataset.system = key;

    Object.assign(button.style, {
      border: "1px solid rgba(150,180,230,0.28)",
      borderRadius: "20px",
      padding: "8px 12px",
      background: currentSystem === key
        ? "rgba(80,125,210,0.35)"
        : "rgba(10,18,35,0.78)",
      color: "#e8efff",
      cursor: "pointer",
      fontSize: "11px",
      letterSpacing: "0.04em"
    });

    button.addEventListener("click", () => buildSystem(key));
    selector.appendChild(button);
  });
}

// ------------------------------------------------------
// PLANET PICKER
// ------------------------------------------------------

function buildPlanetPicker() {
  const picker = element("planetPicker");
  if (!picker) return;

  picker.innerHTML = "";

  const starButton = document.createElement("button");
  starButton.textContent = "✦ Star";
  starButton.dataset.id = "star";
  starButton.addEventListener("click", () => selectPlanet("star"));
  picker.appendChild(starButton);

  activePlanets.forEach(planet => {
    const button = document.createElement("button");
    button.textContent = planet.name;
    button.dataset.id = planet.id;
    button.addEventListener("click", () => selectPlanet(planet.id));
    picker.appendChild(button);
  });

  updatePickerSelection();
}

function updatePickerSelection() {
  document.querySelectorAll("#planetPicker button").forEach(button => {
    button.classList.toggle("selected", button.dataset.id === selected);
  });
}

// ------------------------------------------------------
// INFORMATION PANEL
// ------------------------------------------------------

function updatePlanetPanel(id) {
  const data = getSystemData(currentSystem);
  const star = data.star;

  if (id === "star") {
    element("planetType").textContent = "STAR";
    element("planetName").textContent = star.name;
    element("planetIntro").textContent =
      `${data.subtitle}. ${data.distance}.`;

    const starFacts = [
      ["STAR TYPE", currentSystem === "solar" ? "G-type main sequence" :
        currentSystem === "proxima" ? "Red dwarf" :
        currentSystem === "trappist" ? "Ultracool red dwarf" : "Cool red dwarf"],
      ["TEMPERATURE", star.temperature || "Unknown"],
      ["MASS", star.mass ? `${star.mass} solar masses` : "Unknown"],
      ["RADIUS", star.radius ? `${star.radius} solar radii` : "Unknown"]
    ];

    element("planetFacts").innerHTML = starFacts.map(([label, value]) => `
      <div class="fact-cell">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `).join("");

    element("planetFunFact").textContent =
      currentSystem === "solar"
        ? "The Sun contains about 99.86% of the total mass of the Solar System."
        : `This star is about ${data.distance} from Earth.`;

    element("planetDescription").textContent =
      data.note || "Explore this star and its planetary system.";

    element("moonInfo").textContent =
      `Central star of ${data.planets.length} displayed planet${data.planets.length === 1 ? "" : "s"}.`;

    element("discoverButton").style.display = "none";
    renderKnowledge(data, null);
    return;
  }

  const planet = activePlanets.find(p => p.id === id);
  if (!planet) return;

  element("planetType").textContent = planet.type || "EXOPLANET";
  element("planetName").textContent = planet.name;
  element("planetIntro").textContent = planet.intro || "Planet in this system.";

  const facts = [
    ["DIAMETER", planet.diameter || "Unknown"],
    ["MASS", planet.mass || "Unknown"],
    ["GRAVITY", planet.gravity || "Unknown"],
    ["TEMPERATURE", planet.temperature || "Unknown"],
    ["ORBITAL PERIOD", planet.period ? `${planet.period} ${currentSystem === "solar" ? "Earth years" : "Earth days"}` : "Unknown"],
    ["ATMOSPHERE", planet.atmosphere || "Unknown"],
    ["MOONS", planet.moons || "Unknown"],
    ["RINGS", planet.rings || "Unknown"]
  ];

  element("planetFacts").innerHTML = facts.map(([label, value]) => `
    <div class="fact-cell">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");

  element("planetFunFact").textContent = planet.fact || "Explore the properties of this world.";
  element("planetDescription").textContent = planet.description || "Further details are not currently available.";
  element("moonInfo").textContent = planet.moonsText || "No confirmed moon information is available.";

  const discoverButton = element("discoverButton");
  discoverButton.style.display = "block";
  discoverButton.textContent = discovered.has(id)
    ? "DISCOVERY RECORDED ✓"
    : "MARK AS DISCOVERED ✦";

  discoverButton.classList.toggle("done", discovered.has(id));

  renderKnowledge(data, planet);
}

function renderKnowledge(data, planet) {
  const feed = element("knowledgeFeed");
  if (!feed) return;

  feed.innerHTML = "";

  const items = [];

  if (planet) {
    items.push({
      title: "EXPLORATION HISTORY",
      text: planet.history || "No additional history available."
    });

    (planet.extra || []).forEach(fact => {
      items.push({ title: "COSMIC FACT", text: fact });
    });
  } else {
    items.push({
      title: "SYSTEM OVERVIEW",
      text: data.note || data.subtitle
    });

    items.push({
      title: "PLANET COUNT",
      text: `${data.planets.length} planets are loaded in this system.`
    });

    items.push({
      title: "SCIENTIFIC CAUTION",
      text: "Planet colours, surface textures, sizes and orbital spacing are illustrative. They are not photographs or a scale-accurate map."
    });
  }

  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "knowledge-item";

    const heading = document.createElement("strong");
    heading.textContent = item.title;

    const text = document.createElement("p");
    text.textContent = item.text;

    row.append(heading, text);
    feed.appendChild(row);
  });
}

// ------------------------------------------------------
// SELECT PLANETS
// ------------------------------------------------------

function selectPlanet(id) {
  selected = id;
  updatePlanetPanel(id);
  updatePickerSelection();
  updateMissions();

  if (id === "star") {
    focusStar();
    return;
  }

  const mesh = planetMeshes[id];
  if (!mesh) return;

  const worldPosition = new THREE.Vector3();
  mesh.getWorldPosition(worldPosition);

  controls.target.copy(worldPosition);

  const distance = Math.max(7, mesh.geometry.parameters.radius * 9);
  camera.position.copy(worldPosition).add(
    new THREE.Vector3(distance * 0.45, distance * 0.55, distance)
  );
}

// ------------------------------------------------------
// CAMERA
// ------------------------------------------------------

function focusStar() {
  const starSize = systemGroup.userData.starData?.size || 2.8;

  controls.target.set(0, 0, 0);
  camera.position.set(
    starSize * 2.2,
    starSize * 3.2,
    starSize * 7
  );
}

function focusEntireSystem() {
  const groups = systemGroup.userData.planetGroups || [];

  let maxRadius = 12;

  groups.forEach(group => {
    maxRadius = Math.max(maxRadius, group.userData.orbitRadius || 0);
  });

  controls.target.set(0, 0, 0);

  const distance = Math.max(35, maxRadius * 2.65);

  camera.position.set(
    distance * 0.52,
    distance * 0.58,
    distance
  );

  camera.far = Math.max(1500, distance * 12);
  camera.updateProjectionMatrix();
}

// ------------------------------------------------------
// DISCOVERY
// ------------------------------------------------------

element("discoverButton").addEventListener("click", () => {
  if (selected === "star") return;

  discovered.add(selected);
  updatePlanetPanel(selected);
  updateMissions();
});

// ------------------------------------------------------
// MISSIONS
// ------------------------------------------------------

function updateMissions() {
  const list = element("missionList");
  if (!list) return;

  list.innerHTML = "";

  const state = {
    selected,
    discovered: [...discovered],
    mass: massMultiplier,
    gravity: gravityMultiplier,
    radius: radiusMultiplier,
    speed
  };

  let completed = 0;

  missions.forEach(mission => {
    const done = Boolean(mission.check(state));
    if (done) completed++;

    const row = document.createElement("div");
    row.className = `mission ${done ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = done;
    checkbox.disabled = true;

    const content = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = mission.title;

    const detail = document.createElement("small");
    detail.textContent = mission.detail;

    content.append(title, detail);
    row.append(checkbox, content);
    list.appendChild(row);
  });

  element("missionCount").textContent = `${completed}/${missions.length}`;
  element("discoveryCount").textContent = discovered.size;
}

// ------------------------------------------------------
// PHYSICS PANEL CONTROLS
// ------------------------------------------------------

function updatePhysicsLabels() {
  element("massValue").textContent = `${massMultiplier.toFixed(2)}×`;
  element("gravityValue").textContent = `${gravityMultiplier.toFixed(2)}×`;
  element("radiusValue").textContent = `${radiusMultiplier.toFixed(0)}×`;
  element("speedLabel").textContent = `${speed.toFixed(1)}×`;

  const strength = massMultiplier * gravityMultiplier;

  let message = `Displayed orbital animation: ${strength.toFixed(2)}× effective gravity setting. `;

  if (strength > 1.05) {
    message += "The orbital animation runs more slowly under the stronger-gravity setting.";
  } else if (strength < 0.95) {
    message += "The orbital animation runs faster under the weaker-gravity setting.";
  } else {
    message += "Standard visual settings are active.";
  }

  message += " This display is an educational visualisation, not a full N-body simulation.";

  element("experimentResult").textContent = message;
}

function bindSlider(id, callback) {
  const slider = element(id);
  if (!slider) return;

  slider.addEventListener("input", () => {
    callback(Number(slider.value));
    updatePhysicsLabels();
    updateMissions();
  });
}

bindSlider("sunMass", value => {
  massMultiplier = value;
});

bindSlider("gravity", value => {
  gravityMultiplier = value;
});

bindSlider("sunRadius", value => {
  radiusMultiplier = value;

  const starGroup = systemGroup.userData.starGroup;
  if (!starGroup) return;

  const base = starGroup.userData.baseSize;
  const visualScale = Math.min(
    3.5,
    1 + Math.log10(Math.max(1, value)) * 0.65
  );

  starGroup.scale.setScalar(visualScale);
});

bindSlider("speed", value => {
  speed = Math.min(20, Math.max(0, value));
});

// ------------------------------------------------------
// RESET CONTROLS
// ------------------------------------------------------

function resetPhysics() {
  massMultiplier = 1;
  gravityMultiplier = 1;
  radiusMultiplier = 1;
  speed = 1;

  element("sunMass").value = 1;
  element("gravity").value = 1;
  element("sunRadius").value = 1;
  element("speed").value = 1;

  systemGroup.scale.setScalar(1);

  const starGroup = systemGroup.userData.starGroup;
  if (starGroup) starGroup.scale.setScalar(1);

  updatePhysicsLabels();
  updateMissions();
}

element("resetPhysics").addEventListener("click", resetPhysics);

element("resetAll").addEventListener("click", () => {
  resetPhysics();
  discovered.clear();
  buildSystem("solar");
  selectPlanet("star");
  updateMissions();
});

element("pauseSimulation").addEventListener("click", event => {
  paused = !paused;
  event.currentTarget.textContent = paused ? "▶ RESUME" : "Ⅱ PAUSE";
});

element("toggleOrbits").addEventListener("click", event => {
  showOrbits = !showOrbits;

  Object.values(orbitLines).forEach(line => {
    line.visible = showOrbits;
  });

  event.currentTarget.classList.toggle("active", showOrbits);
});

element("focusSun").addEventListener("click", focusStar);
element("focusSystem").addEventListener("click", focusEntireSystem);

// ------------------------------------------------------
// POINTER SELECTION
// ------------------------------------------------------

renderer.domElement.addEventListener("pointerdown", event => {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(
    Object.values(planetMeshes),
    false
  );

  if (hits.length) {
    selectPlanet(hits[0].object.userData.planetId);
  }
});

// ------------------------------------------------------
// BACKGROUND STARS
// ------------------------------------------------------

function createBackgroundStars() {
  const count = 4500;
  const positions = new Float32Array(count * 3);
  const colours = new Float32Array(count * 3);
  const random = seededRandom(2026);

  for (let i = 0; i < count; i++) {
    const radius = 180 + random() * 950;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    const tint = random();

    colours[i * 3] = 0.65 + tint * 0.35;
    colours[i * 3 + 1] = 0.72 + tint * 0.24;
    colours[i * 3 + 2] = 0.85 + tint * 0.15;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));

  const material = new THREE.PointsMaterial({
    size: 1.15,
    vertexColors: true,
    sizeAttenuation: true
  });

  scene.add(new THREE.Points(geometry, material));
}

createBackgroundStars();

// ------------------------------------------------------
// KNOWLEDGE FEED
// ------------------------------------------------------

function showGeneralFacts() {
  const feed = element("knowledgeFeed");
  if (!feed) return;

  feed.innerHTML = "";

  cosmicFacts.slice(0, 4).forEach(fact => {
    const row = document.createElement("div");
    row.className = "knowledge-item";
    row.textContent = `✦ ${fact}`;
    feed.appendChild(row);
  });
}

// ------------------------------------------------------
// RESIZE
// ------------------------------------------------------

function resize() {
  const width = Math.max(1, space.clientWidth);
  const height = Math.max(1, space.clientHeight);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

new ResizeObserver(resize).observe(space);
resize();

// ------------------------------------------------------
// ANIMATION
// ------------------------------------------------------

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (!paused) {
    elapsed += delta * speed;

    const groups = systemGroup.userData.planetGroups || [];
    const data = getSystemData(currentSystem);

    groups.forEach(group => {
      const planet = group.userData.planet;
      const period = Math.max(0.01, Number(planet.period) || 1);

      const isSolar = currentSystem === "solar";

      // Periods in the source data are years for the Solar System
      // and days for the exoplanet systems.
      const baseRate = isSolar
        ? 0.24 / Math.sqrt(period)
        : 0.8 / Math.sqrt(period);

      const gravityFactor = Math.sqrt(
        Math.max(0.05, massMultiplier * gravityMultiplier)
      );

      const angularSpeed = baseRate / gravityFactor;

      group.userData.orbitAngle += delta * speed * angularSpeed;

      const angle = group.userData.orbitAngle;
      const radius = group.userData.orbitRadius;

      group.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * Math.sin(
          THREE.MathUtils.degToRad(planet.inclination || 0)
        ) * radius,
        Math.sin(angle) * Math.cos(
          THREE.MathUtils.degToRad(planet.inclination || 0)
        ) * radius
      );

      const sphere = group.children.find(
        child => child.userData && child.userData.isPlanet
      );

      if (sphere) {
        sphere.rotation.y += delta * 0.12;
      }
    });

    if (activeStar) {
      activeStar.rotation.y += delta * 0.035;
    }

    if (starGlow) {
      const pulse = 1 + Math.sin(elapsed * 1.4) * 0.025;
      starGlow.scale.setScalar(
        (systemGroup.userData.starData?.size || 2.8) * 7 * pulse
      );
    }

    starRings.forEach((ring, index) => {
      ring.rotation.z += delta * (index % 2 ? -0.025 : 0.025);
    });

    if (element("elapsed")) {
      element("elapsed").textContent = `${elapsed.toFixed(1)} visual time units`;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

// ------------------------------------------------------
// START
// ------------------------------------------------------

showGeneralFacts();
buildSystem("solar");
animate();
