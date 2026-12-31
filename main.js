
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { planets as solarPlanets, missions, cosmicFacts } from "./data.js";
import { exoplanetSystems } from "./exoplanet-data.js";
import { SolarPhysics } from "./physics.js";

// ======================================================
// COSMALYTH — UNIFIED 3D SYSTEM EXPLORER
// ======================================================

const $ = id => document.getElementById(id);
const space = $("space");

if (!space) throw new Error("Missing #space container.");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02030a);
scene.fog = new THREE.FogExp2(0x02030a, 0.00012);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 5000);
camera.position.set(0, 90, 155);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
space.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.enableRotate = true;
controls.enableZoom = true;
controls.enablePan = false;
controls.rotateSpeed = 0.82;
controls.zoomSpeed = 0.9;
controls.minDistance = 2;
controls.maxDistance = 2500;
// One finger rotates; two fingers zoom/pan. Mouse drag also rotates.
controls.touches.ONE = THREE.TOUCH.ROTATE;
controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
renderer.domElement.style.touchAction = "none";
renderer.domElement.style.cursor = "grab";
renderer.domElement.addEventListener("pointerdown", () => { renderer.domElement.style.cursor = "grabbing"; });
window.addEventListener("pointerup", () => { renderer.domElement.style.cursor = "grab"; });

scene.add(new THREE.AmbientLight(0x71809e, 0.55));

const backgroundLight = new THREE.DirectionalLight(0x9ebcff, 0.3);
backgroundLight.position.set(-30, 40, 25);
scene.add(backgroundLight);

// ======================================================
// STATE
// ======================================================

let currentSystem = "solar";
let selected = "star";
let activePlanets = [];
let planetMeshes = {};
let orbitLines = {};
let systemGroup = new THREE.Group();
let physics = null;

let displayScale = 12;
let elapsed = 0;
let speed = 1;
let paused = false;
let showOrbits = true;

let massMultiplier = 1;
let gravityMultiplier = 1;
let radiusMultiplier = 1;

let starRings = [];
let discovered = new Set();

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();

const SYSTEM_NAMES = {
  solar: "SOLAR SYSTEM",
  proxima: "PROXIMA CENTAURI",
  trappist: "TRAPPIST-1",
  kepler: "KEPLER-186",
  cancri: "55 CANCRI",
  kepler90: "KEPLER-90",
  hd10180: "HD 10180",
  lhs1140: "LHS 1140"
};

const SYSTEM_DISPLAY = {
  solar: 12,
  proxima: 300,
  trappist: 240,
  kepler: 220,
  cancri: 75,
  kepler90: 180,
  hd10180: 260,
  lhs1140: 90
};

// ======================================================
// UTILITIES
// ======================================================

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

function disposeGroup(group) {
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

function safeText(id, value) {
  const node = $(id);
  if (node) node.textContent = value ?? "";
}

function getSystemData(key) {
  if (key === "solar") {
    return {
      id: "solar",
      name: "Solar System",
      subtitle: "Our home planetary system",
      distance: "Our local planetary system",
      note: "The Solar System is displayed with compressed distances and enlarged planet sizes.",
      star: {
        name: "The Sun",
        color: 0xffbd55,
        size: 2.8,
        mass: 1,
        radius: 1,
        temperature: "About 5,778 K"
      },
      planets: solarPlanets
    };
  }

  return exoplanetSystems[key];
}

// ======================================================
// PROCEDURAL PLANET TEXTURES
// ======================================================

function makePlanetTexture(planet) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const random = seededRandom(seededNumber(planet.id));

  const base = new THREE.Color(planet.color || 0x888888);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, 512, 256);

  const isGasGiant =
    /jupiter|saturn/i.test(planet.id) ||
    /gas giant/i.test(planet.type || "");

  if (isGasGiant) {
    for (let y = 0; y < 256; y += 7 + random() * 13) {
      ctx.fillStyle = random() > 0.5
        ? "rgba(255,230,190,0.28)"
        : "rgba(35,20,15,0.24)";
      ctx.fillRect(0, y, 512, 4 + random() * 12);
    }

    for (let i = 0; i < 25; i++) {
      ctx.beginPath();
      ctx.ellipse(
        random() * 512,
        random() * 256,
        12 + random() * 35,
        4 + random() * 12,
        0, 0, Math.PI * 2
      );
      ctx.fillStyle = "rgba(255,220,180,0.2)";
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 1800; i++) {
      ctx.beginPath();
      ctx.arc(
        random() * 512,
        random() * 256,
        1 + random() * 8,
        0, Math.PI * 2
      );
      ctx.fillStyle = random() > 0.5
        ? "rgba(255,255,255,0.11)"
        : "rgba(0,0,0,0.14)";
      ctx.fill();
    }

    for (let i = 0; i < 35; i++) {
      ctx.beginPath();
      ctx.ellipse(
        random() * 512,
        random() * 256,
        10 + random() * 45,
        5 + random() * 22,
        random() * Math.PI,
        0, Math.PI * 2
      );
      ctx.fillStyle = random() > 0.5
        ? "rgba(220,210,190,0.18)"
        : "rgba(20,15,15,0.17)";
      ctx.fill();
    }
  }

  const shade = ctx.createLinearGradient(0, 0, 0, 256);
  shade.addColorStop(0, "rgba(0,0,0,0.34)");
  shade.addColorStop(0.5, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 512, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(
    renderer.capabilities.getMaxAnisotropy(), 8
  );

  return texture;
}

// ======================================================
// DISTINCT STAR SURFACES
// ======================================================

function makeStarTexture(color, seedText, type) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const random = seededRandom(seededNumber(seedText));
  const c = new THREE.Color(color);

  const rgb = `rgb(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)})`;

  const gradient = ctx.createLinearGradient(0, 0, 0, 256);

  if (type === "sun") {
    gradient.addColorStop(0, "#a84b13");
    gradient.addColorStop(0.5, "#ffbd50");
    gradient.addColorStop(1, "#b84d0c");
  } else if (type === "ultracool") {
    gradient.addColorStop(0, "#380b20");
    gradient.addColorStop(0.5, "#b83c48");
    gradient.addColorStop(1, "#4a102a");
  } else if (type === "orange") {
    gradient.addColorStop(0, "#602017");
    gradient.addColorStop(0.5, "#e17b42");
    gradient.addColorStop(1, "#6c251c");
  } else {
    gradient.addColorStop(0, "#350b17");
    gradient.addColorStop(0.5, rgb);
    gradient.addColorStop(1, "#410c18");
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);

  const spots = type === "ultracool" ? 900 : type === "sun" ? 2500 : 1500;

  for (let i = 0; i < spots; i++) {
    const x = random() * 512;
    const y = random() * 256;
    const radius = 1 + random() * (type === "sun" ? 3 : 6);

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);

    ctx.fillStyle = random() > 0.5
      ? "rgba(255,240,190,0.2)"
      : "rgba(35,0,0,0.24)";

    ctx.fill();
  }

  // Sun granulation / stellar convection cells
  if (type === "sun") {
    for (let i = 0; i < 180; i++) {
      ctx.beginPath();
      ctx.ellipse(
        random() * 512,
        random() * 256,
        2 + random() * 8,
        2 + random() * 5,
        random() * Math.PI,
        0, Math.PI * 2
      );
      ctx.fillStyle = "rgba(255,240,160,0.24)";
      ctx.fill();
    }
  }

  return new THREE.CanvasTexture(canvas);
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);

  gradient.addColorStop(0, "rgba(255,255,255,0.9)");
  gradient.addColorStop(0.15, "rgba(255,220,160,0.55)");
  gradient.addColorStop(0.45, "rgba(255,120,50,0.2)");
  gradient.addColorStop(1, "rgba(255,80,30,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

function getStarType(key) {
  if (key === "solar" || key === "cancri") return "sun";
  if (key === "trappist") return "ultracool";
  if (key === "kepler") return "orange";
  return "red";
}

function createStar(starData, key) {
  const group = new THREE.Group();
  const size = starData.size || 2.8;
  const colour = starData.color || 0xffbd55;
  const type = getStarType(key);

  const texture = makeStarTexture(colour, key, type);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(size, 72, 72),
    new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffffff
    })
  );

  core.userData.isStar = true;
  group.add(core);

  // Corona
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(size * 1.18, 48, 48),
    new THREE.MeshBasicMaterial({
      color: colour,
      transparent: true,
      opacity: key === "solar" ? 0.22 : 0.12,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  group.add(corona);

  // Outer glow
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: colour,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  glow.scale.set(size * 7, size * 7, 1);
  group.add(glow);

  // Star-specific surrounding rings
  const ringCount = 0;
  const rings = [];

  for (let i = 0; i < ringCount; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(
        size * (1.35 + i * 0.2),
        size * 0.018,
        8,
        120
      ),
      new THREE.MeshBasicMaterial({
        color: colour,
        transparent: true,
        opacity: 0.22 - i * 0.04,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    ring.rotation.x = 0.5 + i * 0.65;
    ring.rotation.y = 0.3 + i * 0.45;
    group.add(ring);
    rings.push(ring);
  }

  const light = new THREE.PointLight(colour, 180, 0, 1.3);
  group.add(light);

  group.userData.core = core;
  group.userData.glow = glow;
  group.userData.rings = rings;
  group.userData.baseSize = size;

  return group;
}

// ======================================================
// ORBIT GEOMETRY
// ======================================================

function getOrbitRadius(planet) {
  return Math.max(4, Number(planet.distance) * displayScale);
}

function makeOrbit(radius, inclination = 0, colour = 0x657da9) {
  const points = [];
  const tilt = THREE.MathUtils.degToRad(inclination);

  for (let i = 0; i <= 256; i++) {
    const angle = i / 256 * Math.PI * 2;

    points.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * Math.sin(tilt) * radius,
      Math.sin(angle) * Math.cos(tilt) * radius
    ));
  }

  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({
      color: colour,
      transparent: true,
      opacity: 0.42
    })
  );
}

// ======================================================
// PLANETS
// ======================================================

function createPlanet(planet, index) {
  const group = new THREE.Group();

  const orbitRadius = getOrbitRadius(planet);

  const size = Math.max(
    currentSystem === "solar" ? 0.42 : 0.48,
    (Number(planet.size) || 0.25) *
      (currentSystem === "solar" ? 1.8 : 2.5)
  );

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(size, 48, 48),
    new THREE.MeshStandardMaterial({
      map: makePlanetTexture(planet),
      roughness: 0.92,
      metalness: 0.01
    })
  );

  sphere.userData.isPlanet = true;
  sphere.userData.planetId = planet.id;
  group.add(sphere);

  // Subtle atmospheric rim gives each world depth without pretending to be
  // a photograph. Gas/ice giants receive a slightly stronger atmospheric edge.
  if (!/mercury/i.test(planet.id)) {
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(size * 1.055, 40, 40),
      new THREE.MeshBasicMaterial({
        color: planet.color || 0x8bbcff,
        transparent: true,
        opacity: /giant/i.test(planet.type || "") ? 0.12 : 0.075,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    group.add(atmosphere);
  }

  if (planet.id === "saturn") {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(size * 1.45, size * 2.7, 120),
      new THREE.MeshStandardMaterial({
        color: 0xc8b58d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      })
    );

    ring.rotation.x = Math.PI / 2.25;
    group.add(ring);
  }

  if (planet.id === "earth") {
    group.add(new THREE.Mesh(
      new THREE.SphereGeometry(size * 1.14, 40, 40),
      new THREE.MeshBasicMaterial({
        color: 0x5aaeff,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    ));
  }

  if (currentSystem !== "solar") {
    group.add(new THREE.Mesh(
      new THREE.SphereGeometry(size * 1.08, 32, 32),
      new THREE.MeshBasicMaterial({
        color: planet.color || 0x9b9b9b,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide,
        depthWrite: false
      })
    ));
  }

  const orbitColour = currentSystem === "solar"
    ? 0x657da9
    : currentSystem === "trappist"
      ? 0xa45c63
      : 0x8c7cae;

  const orbit = makeOrbit(
    orbitRadius,
    planet.inclination || 0,
    orbitColour
  );

  systemGroup.add(orbit);
  orbitLines[planet.id] = orbit;

  group.userData.orbitRadius = orbitRadius;
  group.userData.planet = planet;
  group.userData.orbitAngle = index * 1.7;

  systemGroup.add(group);
  planetMeshes[planet.id] = sphere;

  return group;
}

// ======================================================
// CAMERA
// ======================================================

function focusStar() {
  const size = systemGroup.userData.starData?.size || 2.8;

  controls.target.set(0, 0, 0);
  camera.position.set(size * 2.2, size * 3.2, size * 7);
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

  camera.far = Math.max(5000, distance * 12);
  camera.updateProjectionMatrix();
}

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

  const position = new THREE.Vector3();
  mesh.getWorldPosition(position);

  controls.target.copy(position);

  const radius = mesh.geometry.parameters.radius;
  const distance = Math.max(7, radius * 9);

  camera.position.copy(position).add(
    new THREE.Vector3(distance * 0.45, distance * 0.55, distance)
  );
}

// ======================================================
// PLANET INFORMATION
// ======================================================

function updatePlanetPanel(id) {
  const data = getSystemData(currentSystem);
  const star = data.star;

  if (id === "star") {
    safeText("planetType", "STAR");
    safeText("planetName", star.name);
    safeText("planetIntro", `${data.subtitle}. ${data.distance}.`);

    const facts = [
      ["STAR TYPE",
        currentSystem === "solar" ? "G-type main sequence" :
        currentSystem === "proxima" ? "Red dwarf" :
        currentSystem === "trappist" ? "Ultracool red dwarf" :
        currentSystem === "cancri" ? "G-type main-sequence star" : "Cool red dwarf"],
      ["TEMPERATURE", star.temperature || "Unknown"],
      ["MASS", star.mass ? `${star.mass} solar masses` : "Unknown"],
      ["RADIUS", star.radius ? `${star.radius} solar radii` : "Unknown"],
      ["SYSTEM SIZE", `${data.planets.length} planets`],
      ["DISTANCE", data.distance]
    ];

    const factsNode = $("planetFacts");
    if (factsNode) {
      factsNode.innerHTML = facts.map(([label, value]) => `
        <div class="fact-cell">
          <span>${label}</span>
          <strong>${value}</strong>
        </div>
      `).join("");
    }

    safeText("planetFunFact",
      currentSystem === "solar"
        ? "The Sun contains about 99.86% of the total mass of the Solar System."
        : `This star is approximately ${data.distance} from Earth.`
    );

    safeText("planetDescription", data.note || data.subtitle);
    safeText("moonInfo",
      `Central star of ${data.planets.length} displayed planets.`
    );

    const button = $("discoverButton");
    if (button) button.style.display = "none";

    renderKnowledge(data, null);
    return;
  }

  const planet = activePlanets.find(p => p.id === id);
  if (!planet) return;

  safeText("planetType", planet.type || "EXOPLANET");
  safeText("planetName", planet.name);
  safeText("planetIntro", planet.intro || "Planet in this system.");

  const facts = [
    ["DIAMETER", planet.diameter || "Unknown"],
    ["MASS", planet.mass || "Unknown"],
    ["GRAVITY", planet.gravity || "Unknown"],
    ["TEMPERATURE", planet.temperature || "Unknown"],
    ["ORBITAL PERIOD", planet.period
      ? `${planet.period} ${currentSystem === "solar" ? "Earth years" : "Earth days"}`
      : "Unknown"],
    ["ATMOSPHERE", planet.atmosphere || "Unknown"],
    ["MOONS", planet.moons || "Unknown"],
    ["RINGS", planet.rings || "Unknown"],
    ["ROTATION", planet.rotation || "Unknown"],
    ["ORBITAL DISTANCE", planet.distance ? `${planet.distance} AU` : "Unknown"]
  ];

  const factsNode = $("planetFacts");
  if (factsNode) {
    factsNode.innerHTML = facts.map(([label, value]) => `
      <div class="fact-cell">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `).join("");
  }

  safeText("planetFunFact", planet.fact || "Explore this world.");
  safeText("planetDescription", planet.description || "Further details are not currently available.");
  safeText("moonInfo", planet.moonsText || "No confirmed moon information is available.");

  const button = $("discoverButton");

  if (button) {
    button.style.display = "block";
    button.textContent = discovered.has(id)
      ? "DISCOVERY RECORDED ✓"
      : "MARK AS DISCOVERED ✦";

    button.classList.toggle("done", discovered.has(id));
  }

  renderKnowledge(data, planet);
}

function renderKnowledge(data, planet) {
  const feed = $("knowledgeFeed");
  if (!feed) return;

  feed.innerHTML = "";

  const items = planet
    ? [
        {
          title: "EXPLORATION HISTORY",
          text: planet.history || "No additional history available."
        },
        ...(planet.extra || []).map(text => ({
          title: "COSMIC FACT",
          text
        }))
      ]
    : [
        {
          title: "SYSTEM OVERVIEW",
          text: data.note || data.subtitle
        },
        {
          title: "PLANET COUNT",
          text: `${data.planets.length} planets loaded in this system.`
        },
        {
          title: "SCIENTIFIC CAUTION",
          text: "Planet colours, surface textures, sizes and orbital spacing are illustrative, not photographs or scale-accurate representations."
        },
        ...cosmicFacts.slice(0, 5).map((text, index) => ({
          title: `UNIVERSE FACT ${String(index + 1).padStart(2, "0")}`,
          text
        }))
      ];

  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "knowledge-item";

    const title = document.createElement("strong");
    title.textContent = item.title;

    const text = document.createElement("p");
    text.textContent = item.text;

    row.append(title, text);
    feed.appendChild(row);
  });
}

// ======================================================
// PLANET PICKER
// ======================================================

function buildPlanetPicker() {
  const picker = $("planetPicker");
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

// ======================================================
// SYSTEM SELECTOR
// ======================================================

function buildSystemSelector() {
  let selector = $("cosmalyth-system-switcher");

  if (!selector) {
    selector = document.createElement("div");
    selector.id = "cosmalyth-system-switcher";

    const controlsNode = document.querySelector(".scene-controls");

    if (controlsNode) {
      controlsNode.insertAdjacentElement("afterend", selector);
    } else {
      space.parentElement.appendChild(selector);
    }
  }

  selector.innerHTML = "";

  Object.entries({
    solar: "☀ Solar System",
    proxima: "🔴 Proxima",
    trappist: "✦ TRAPPIST-1",
    kepler: "✧ Kepler-186",
    cancri: "✦ 55 Cancri",
    kepler90: "✧ Kepler-90 · 8 planets",
    hd10180: "✦ HD 10180 · 6 planets",
    lhs1140: "◉ LHS 1140"
  }).forEach(([key, label]) => {
    const button = document.createElement("button");
    button.textContent = label;

    Object.assign(button.style, {
      border: "1px solid rgba(150,180,230,0.28)",
      borderRadius: "20px",
      padding: "8px 12px",
      background: currentSystem === key
        ? "rgba(80,125,210,0.35)"
        : "rgba(10,18,35,0.78)",
      color: "#e8efff",
      cursor: "pointer",
      fontSize: "11px"
    });

    button.addEventListener("click", () => buildSystem(key));
    selector.appendChild(button);
  });

  Object.assign(selector.style, {
    display: "flex",
    flexWrap: "wrap",
    gap: "7px",
    padding: "8px 10px",
    position: "relative",
    zIndex: "5"
  });
}

// ======================================================
// MISSIONS
// ======================================================

function updateMissions() {
  const list = $("missionList");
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

  safeText("missionCount", `${completed}/${missions.length}`);
  safeText("discoveryCount", discovered.size);
}

// ======================================================
// PHYSICS CONTROLS
// ======================================================

function updatePhysicsLabels() {
  safeText("massValue", `${massMultiplier.toFixed(2)}×`);
  safeText("gravityValue", `${gravityMultiplier.toFixed(2)}×`);
  safeText("radiusValue", `${radiusMultiplier.toFixed(0)}×`);
  safeText("speedLabel", `${speed.toFixed(2)}×`);

  const strength = massMultiplier * gravityMultiplier;

  safeText(
    "experimentResult",
    `Effective gravity setting: ${strength.toFixed(2)}×. This is an educational simulation, not a complete N-body model.`
  );
}

function bindSlider(id, callback) {
  const slider = $(id);
  if (!slider) return;

  slider.addEventListener("input", () => {
    callback(Number(slider.value));
    updatePhysicsLabels();
    updateMissions();
  });
}

bindSlider("sunMass", value => {
  massMultiplier = value;

  const baseMass = systemGroup.userData.starData?.mass || 1;
  if (physics) physics.setMass(baseMass * value);
});

bindSlider("gravity", value => {
  gravityMultiplier = value;
  if (physics) physics.setGravity(value);
});

bindSlider("sunRadius", value => {
  radiusMultiplier = value;

  const baseRadius = systemGroup.userData.starData?.radius || 1;
  if (physics) physics.setRadius(baseRadius * value);

  const starGroup = systemGroup.userData.starGroup;

  if (starGroup) {
    const scale = Math.min(
      3.5,
      1 + Math.log10(Math.max(1, value)) * 0.65
    );

    starGroup.scale.setScalar(scale);
  }
});

bindSlider("speed", value => {
  speed = Math.min(20, Math.max(0, value));
});

// ======================================================
// SYSTEM BUILD
// ======================================================

function buildSystem(key) {
  const data = getSystemData(key);

  if (!data || !Array.isArray(data.planets)) {
    console.error("Missing system data:", key);
    return;
  }

  if (data.planets.length === 0) {
    console.error("System has no planets:", key);
    return;
  }

  disposeGroup(systemGroup);

  systemGroup = new THREE.Group();
  scene.add(systemGroup);

  currentSystem = key;
  selected = "star";
  elapsed = 0;
  speed = key === "solar" ? 1 : 0.1;
  if ($("speed")) $("speed").value = speed;

  activePlanets = data.planets;
  planetMeshes = {};
  orbitLines = {};
  starRings = [];

  displayScale = SYSTEM_DISPLAY[key] || 12;

  // Create the physical simulation using the system's AU distances.
  physics = new SolarPhysics(
    data.planets,
    data.star.mass || 1,
    data.star.radius || 1
  );

  physics.setMass(data.star.mass || 1);
  physics.setGravity(1);
  physics.setRadius(data.star.radius || 1);

  // Star
  const starGroup = createStar(data.star, key);
  systemGroup.add(starGroup);

  systemGroup.userData.starGroup = starGroup;
  systemGroup.userData.starData = data.star;

  // Central illumination
  const light = new THREE.PointLight(
    data.star.color || 0xffbd55,
    220,
    0,
    1.5
  );

  systemGroup.add(light);

  // Planets
  const groups = [];

  data.planets.forEach((planet, index) => {
    groups.push(createPlanet(planet, index));
  });

  systemGroup.userData.planetGroups = groups;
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

// ======================================================
// DISCOVERY
// ======================================================

const discoverButton = $("discoverButton");

if (discoverButton) {
  discoverButton.addEventListener("click", () => {
    if (selected === "star") return;

    discovered.add(selected);
    updatePlanetPanel(selected);
    updateMissions();
  });
}

// ======================================================
// BUTTONS
// ======================================================

function resetPhysics() {
  massMultiplier = 1;
  gravityMultiplier = 1;
  radiusMultiplier = 1;
  speed = 1;

  if ($("sunMass")) $("sunMass").value = 1;
  if ($("gravity")) $("gravity").value = 1;
  if ($("sunRadius")) $("sunRadius").value = 1;
  if ($("speed")) $("speed").value = 1;

  const starData = systemGroup.userData.starData || {};

  if (physics) {
    physics.reset();
    physics.setMass(starData.mass || 1);
    physics.setGravity(1);
    physics.setRadius(starData.radius || 1);
  }

  const starGroup = systemGroup.userData.starGroup;
  if (starGroup) starGroup.scale.setScalar(1);

  updatePhysicsLabels();
  updateMissions();
}

if ($("resetPhysics")) {
  $("resetPhysics").addEventListener("click", resetPhysics);
}

if ($("resetAll")) {
  $("resetAll").addEventListener("click", () => {
    discovered.clear();
    resetPhysics();
    buildSystem("solar");
  });
}

if ($("pauseSimulation")) {
  $("pauseSimulation").addEventListener("click", event => {
    paused = !paused;
    event.currentTarget.textContent = paused ? "▶ RESUME" : "Ⅱ PAUSE";
  });
}

if ($("toggleOrbits")) {
  $("toggleOrbits").addEventListener("click", event => {
    showOrbits = !showOrbits;

    Object.values(orbitLines).forEach(line => {
      line.visible = showOrbits;
    });

    event.currentTarget.classList.toggle("active", showOrbits);
  });
}

if ($("focusSun")) {
  $("focusSun").addEventListener("click", focusStar);
}

if ($("focusSystem")) {
  $("focusSystem").addEventListener("click", focusEntireSystem);
}

// ======================================================
// PLANET CLICK
// ======================================================

// Direct manipulation: drag a planet to place it elsewhere in its system.
let pressOrigin = null;
let grabbedBody = null;
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragPoint = new THREE.Vector3();
function setPointerFromEvent(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
}
renderer.domElement.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  pressOrigin = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  setPointerFromEvent(event);
  const hits = raycaster.intersectObjects(Object.values(planetMeshes), false);
  if (!hits.length) return;
  const id = hits[0].object.userData.planetId;
  grabbedBody = physics?.planets.find(body => body.id === id) || null;
  if (grabbedBody) {
    controls.enabled = false;
    selectPlanet(id);
    renderer.domElement.style.cursor = "grabbing";
    renderer.domElement.setPointerCapture?.(event.pointerId);
  }
});
renderer.domElement.addEventListener("pointermove", event => {
  if (!grabbedBody) return;
  setPointerFromEvent(event);
  if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
    grabbedBody.position = [dragPoint.x / displayScale, dragPoint.y / displayScale, dragPoint.z / displayScale];
    grabbedBody.velocity = [0, 0, 0];
  }
});
function releaseGrab() {
  if (grabbedBody) {
    const r = Math.hypot(...grabbedBody.position);
    const v = Math.sqrt(4 * Math.PI * Math.PI * physics.strength / Math.max(r, 0.001));
    const x = grabbedBody.position[0], z = grabbedBody.position[2];
    const length = Math.max(0.0001, Math.hypot(x, z));
    grabbedBody.velocity = [-z / length * v, 0, x / length * v];
    grabbedBody.initialPosition = [...grabbedBody.position];
    grabbedBody.initialVelocity = [...grabbedBody.velocity];
  }
  grabbedBody = null;
  controls.enabled = true;
  renderer.domElement.style.cursor = "grab";
  pressOrigin = null;
}
renderer.domElement.addEventListener("pointerup", event => {
  if (grabbedBody) { releaseGrab(); return; }
  if (!pressOrigin || pressOrigin.pointerId !== event.pointerId) return;
  const moved = Math.hypot(event.clientX - pressOrigin.x, event.clientY - pressOrigin.y);
  pressOrigin = null;
  if (moved > 9) return;
  setPointerFromEvent(event);
  const hits = raycaster.intersectObjects(Object.values(planetMeshes), false);
  if (hits.length) selectPlanet(hits[0].object.userData.planetId);
});
renderer.domElement.addEventListener("pointercancel", releaseGrab);

// ======================================================
// BACKGROUND STARS
// ======================================================

function createBackgroundStars() {
  const count = 6500;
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

  // Distant, soft nebulae add depth while keeping the planets readable.
  function nebulaTexture(inner, outer) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(0.48, outer);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }

  const nebulae = [
    { x: -420, y: 190, z: -620, colour: 0x6376ff, inner: "rgba(110,125,255,0.22)", outer: "rgba(70,45,180,0.08)", scale: 620 },
    { x: 510, y: -260, z: -760, colour: 0xb16cff, inner: "rgba(190,105,255,0.18)", outer: "rgba(90,45,160,0.07)", scale: 760 },
    { x: 120, y: 430, z: 820, colour: 0x43b9dc, inner: "rgba(75,205,240,0.12)", outer: "rgba(40,90,180,0.05)", scale: 540 }
  ];

  nebulae.forEach(item => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: nebulaTexture(item.inner, item.outer),
      color: item.colour,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    sprite.position.set(item.x, item.y, item.z);
    sprite.scale.set(item.scale, item.scale * 0.72, 1);
    scene.add(sprite);
  });
}

createBackgroundStars();

// ======================================================
// RESIZE
// ======================================================

function resize() {
  const width = Math.max(1, space.clientWidth);
  const height = Math.max(1, space.clientHeight);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

new ResizeObserver(resize).observe(space);
resize();

// ======================================================
// ANIMATION
// ======================================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (!paused && physics && speed > 0) {
    // Bounded physics timestep: prevents huge jumps and runaway work.
    physics.step(delta * 0.035 * speed);
  }

  if (!paused) {
    elapsed += delta * speed;

    const groups = systemGroup.userData.planetGroups || [];

    groups.forEach(group => {
      const planet = group.userData.planet;

      const body = physics?.planets.find(p => p.id === planet.id);
      if (!body) return;

      group.position.set(
        body.position[0] * displayScale,
        body.position[1] * displayScale,
        body.position[2] * displayScale
      );

      const sphere = group.children.find(
        child => child.userData && child.userData.isPlanet
      );

      if (sphere) {
        sphere.rotation.y += delta * 0.12;
        sphere.visible = !body.destroyed;
      }
    });

    const starGroup = systemGroup.userData.starGroup;

    if (starGroup) {
      starGroup.userData.core.rotation.y += delta * 0.035;

      starGroup.userData.rings.forEach((ring, index) => {
        ring.rotation.z += delta * (index % 2 ? -0.025 : 0.025);
      });

      const glow = starGroup.userData.glow;

      if (glow) {
        const pulse = 1 + Math.sin(elapsed * 1.4) * 0.025;
        const size = starGroup.userData.baseSize * 7 * pulse;
        glow.scale.set(size, size, 1);
      }
    }

    if ($("elapsed")) {
      $("elapsed").textContent = `${physics?.elapsed.toFixed(3) || "0.000"} simulated years`;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

// ======================================================
// START
// ======================================================

buildSystem("solar");
animate();
