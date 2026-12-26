import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import {
  planets as solarPlanets,
  missions,
  cosmicFacts
} from "./data.js";

import { exoplanetSystems } from "./exoplanet-data.js";
import { SolarPhysics } from "./physics.js";
import { createStarEffects } from "./stellar-effects.js";

const space = document.querySelector("#space");

if (!space) {
  throw new Error("COSMALYTH: missing #space element in index.html");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02040d);
scene.fog = new THREE.FogExp2(0x02040d, 0.00018);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 3000);
camera.position.set(0, 65, 115);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

space.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 5;
controls.maxDistance = 650;

scene.add(new THREE.AmbientLight(0x65718d, 0.42));

// Background stars
const starfieldGeometry = new THREE.BufferGeometry();
const starPositions = new Float32Array(4200 * 3);

for (let i = 0; i < 4200; i++) {
  const r = 350 + Math.random() * 1100;
  const a = Math.random() * Math.PI * 2;
  const z = Math.random() * 2 - 1;
  const q = Math.sqrt(1 - z * z);

  starPositions[i * 3] = r * q * Math.cos(a);
  starPositions[i * 3 + 1] = r * z;
  starPositions[i * 3 + 2] = r * q * Math.sin(a);
}

starfieldGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3)
);

scene.add(
  new THREE.Points(
    starfieldGeometry,
    new THREE.PointsMaterial({
      color: 0xdce8ff,
      size: 1.15,
      sizeAttenuation: true
    })
  )
);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let activeSystem = "solar";
let bodies = solarPlanets;
let physics = new SolarPhysics(bodies);

let starFx = null;
let planetMeshes = {};
let orbitMeshes = {};

let selected = "sun";
let discovered = new Set();

let speed = 1;
let paused = false;
let showOrbits = true;

let lastTime = 0;
let elapsedUI = 0;

function systemData() {
  if (activeSystem === "solar") {
    return {
      name: "Solar System",
      star: {
        name: "The Sun",
        mass: 1,
        radius: 1,
        color: 0xffa83d,
        size: 2.8,
        temperature: "About 5,500°C at the visible surface"
      },
      planets: solarPlanets,
      distance: "Our planetary system"
    };
  }

  return exoplanetSystems[activeSystem];
}

// Compress astronomical distances so the whole system can be viewed.
function scaledDistance(planet) {
  if (activeSystem === "solar") {
    return planet.distance * 10;
  }

  return planet.distance * 115;
}

function disposeSystem() {
  for (const mesh of Object.values(planetMeshes)) {
    scene.remove(mesh);

    mesh.traverse(object => {
      if (object.geometry) {
        object.geometry.dispose();
      }

      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }

  for (const line of Object.values(orbitMeshes)) {
    scene.remove(line);
    line.geometry.dispose();
    line.material.dispose();
  }

  planetMeshes = {};
  orbitMeshes = {};

  if (starFx) {
    scene.remove(starFx.group);
    starFx.dispose();
    starFx = null;
  }
}

function makeOrbit(radius, inclination = 0) {
  const points = [];
  const tilt = THREE.MathUtils.degToRad(inclination || 0);

  for (let i = 0; i <= 220; i++) {
    const angle = (i / 220) * Math.PI * 2;

    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * Math.sin(tilt) * radius,
        Math.sin(angle) * Math.cos(tilt) * radius
      )
    );
  }

  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({
      color: 0x6078a8,
      transparent: true,
      opacity: 0.28
    })
  );
}

function createPlanet(planet) {
  const material = new THREE.MeshStandardMaterial({
    color: planet.color || 0x9a9a9a,
    roughness: 0.88,
    metalness: 0.015
  });

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(planet.size || 0.25, 48, 48),
    material
  );

  mesh.userData.planetId = planet.id;

  mesh.position.set(scaledDistance(planet), 0, 0);

  scene.add(mesh);
  planetMeshes[planet.id] = mesh;

  const orbit = makeOrbit(
    scaledDistance(planet),
    planet.inclination
  );

  scene.add(orbit);
  orbitMeshes[planet.id] = orbit;

  // Saturn's illustrative ring system
  if (planet.id === "saturn") {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(
        planet.size * 1.25,
        planet.size * 2.25,
        100
      ),
      new THREE.MeshStandardMaterial({
        color: 0xc9b68c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        roughness: 0.95
      })
    );

    ring.rotation.x = Math.PI / 2.35;
    mesh.add(ring);
  }

  // Earth's illustrative atmosphere
  if (planet.id === "earth") {
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(planet.size * 1.14, 40, 40),
      new THREE.MeshBasicMaterial({
        color: 0x55aaff,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide
      })
    );

    mesh.add(atmosphere);
  }

  return mesh;
}

function buildSystem() {
  disposeSystem();

  const config = systemData();

  bodies = config.planets;

  physics = new SolarPhysics(
    bodies,
    config.star.mass,
    config.star.radius
  );

  starFx = createStarEffects(config.star);
  scene.add(starFx.group);

  bodies.forEach(createPlanet);

  const extent = Math.max(
    25,
    ...bodies.map(planet => scaledDistance(planet) + planet.size * 3)
  );

  camera.position.set(
    0,
    Math.max(18, extent * 0.55),
    Math.max(30, extent * 0.95)
  );

  controls.target.set(0, 0, 0);

  selected = "sun";
  discovered.clear();

  buildPicker();
  updatePanel("sun");
  updatePhysicsLabels();
  updateMissions();

  const elapsed = document.querySelector("#elapsed");

  if (elapsed) {
    elapsed.textContent = "0.00 years";
  }
}

function buildPicker() {
  const picker = document.querySelector("#planetPicker");

  if (!picker) return;

  picker.innerHTML = "";

  const all = [
    { id: "sun", name: "☀ Star" },
    ...bodies.map(planet => ({
      id: planet.id,
      name: planet.name
    }))
  ];

  all.forEach(planet => {
    const button = document.createElement("button");

    button.textContent = planet.name;
    button.dataset.id = planet.id;

    button.classList.toggle(
      "selected",
      planet.id === selected
    );

    button.addEventListener("click", () => {
      selectBody(planet.id);
    });

    picker.appendChild(button);
  });
}

function updatePanel(id) {
  const planet = bodies.find(item => item.id === id);

  const put = (selector, value) => {
    const element = document.querySelector(selector);

    if (element) {
      element.textContent = value ?? "Unknown";
    }
  };

  if (!planet) {
    put("#planetType", "STAR");
    put("#planetName", systemData().star.name);

    put(
      "#planetIntro",
      `${systemData().name} • ${systemData().distance}`
    );

    const facts = document.querySelector("#planetFacts");

    if (facts) {
      facts.innerHTML = [
        ["MASS", `${systemData().star.mass} solar masses`],
        ["RADIUS", `${systemData().star.radius} solar radii`],
        ["TEMPERATURE", systemData().star.temperature],
        ["SYSTEM", systemData().name]
      ].map(([label, value]) => `
        <div class="fact-cell">
          <span>${label}</span>
          <strong>${value}</strong>
        </div>
      `).join("");
    }

    put(
      "#planetFunFact",
      systemData().note ||
      "The central star dominates the system's gravitational field."
    );

    put(
      "#planetDescription",
      "This 3D model uses a compressed display scale. Orbital values are based on published measurements where available; visible colours and surface details are illustrative."
    );

    put(
      "#moonInfo",
      "No moon information is implied by this system overview."
    );

    const discoverButton = document.querySelector("#discoverButton");

    if (discoverButton) {
      discoverButton.style.display = "none";
    }

    const feed = document.querySelector("#knowledgeFeed");

    if (feed) {
      feed.innerHTML = "";
    }

    return;
  }

  put("#planetType", planet.type);
  put("#planetName", planet.name);
  put("#planetIntro", planet.intro);

  const facts = [
    ["ORBITAL PERIOD", `${planet.period} Earth days`],
    ["ORBITAL DISTANCE", `${planet.distance} AU`],
    ["DIAMETER", planet.diameter],
    ["MASS", planet.mass],
    ["GRAVITY", planet.gravity],
    ["TEMPERATURE", planet.temperature],
    ["ATMOSPHERE", planet.atmosphere],
    ["MOONS", planet.moons],
    ["RINGS", planet.rings],
    ["ROTATION", planet.rotation]
  ];

  const factBox = document.querySelector("#planetFacts");

  if (factBox) {
    factBox.innerHTML = facts.map(([label, value]) => `
      <div class="fact-cell">
        <span>${label}</span>
        <strong>${value ?? "Unknown"}</strong>
      </div>
    `).join("");
  }

  put("#planetFunFact", planet.fact);
  put("#planetDescription", planet.description);
  put("#moonInfo", planet.moonsText);

  const discoverButton = document.querySelector("#discoverButton");

  if (discoverButton) {
    discoverButton.style.display = "block";

    discoverButton.textContent = discovered.has(id)
      ? "DISCOVERY RECORDED ✓"
      : "MARK AS DISCOVERED ✦";

    discoverButton.classList.toggle(
      "done",
      discovered.has(id)
    );
  }

  const feed = document.querySelector("#knowledgeFeed");

  if (feed) {
    feed.innerHTML = `
      <div class="knowledge-item">
        <strong>DATA NOTE</strong><br>
        ${systemData().note || "Solar System reference data."}
      </div>

      <div class="knowledge-item">
        <strong>ORBITAL MODEL</strong><br>
        Period and distance values are reference data.
        The display compresses distances for visibility.
      </div>
    `;
  }
}

function selectBody(id) {
  selected = id;

  updatePanel(id);

  document
    .querySelectorAll("#planetPicker button")
    .forEach(button => {
      button.classList.toggle(
        "selected",
        button.dataset.id === id
      );
    });

  const mesh = planetMeshes[id];

  if (mesh) {
    const target = mesh.position.clone();

    controls.target.copy(target);

    const offset = new THREE.Vector3(
      0,
      Math.max(4, mesh.geometry.parameters.radius * 5),
      Math.max(7, mesh.geometry.parameters.radius * 8)
    );

    camera.position.copy(target).add(offset);
  } else {
    controls.target.set(0, 0, 0);
    camera.position.set(0, 16, 30);
  }

  updateMissions();
}

function injectSystemSelector() {
  const host = space.parentElement || space;

  const bar = document.createElement("div");
  bar.id = "cosmalyth-system-switcher";

  bar.style.cssText = `
    position:absolute;
    z-index:5;
    top:12px;
    left:12px;
    display:flex;
    gap:7px;
    flex-wrap:wrap;
    max-width:95%;
  `;

  const options = [
    ["solar", "SOLAR SYSTEM"],
    ["proxima", "PROXIMA CENTAURI"],
    ["trappist", "TRAPPIST-1"],
    ["kepler", "KEPLER-186"]
  ];

  options.forEach(([id, label]) => {
    const button = document.createElement("button");

    button.textContent = label;

    button.style.cssText = `
      background:rgba(7,15,34,.88);
      color:#dce9ff;
      border:1px solid #50658c;
      border-radius:7px;
      padding:8px 10px;
      font-size:10px;
      letter-spacing:.08em;
      cursor:pointer;
    `;

    button.addEventListener("click", () => {
      activeSystem = id;

      document
        .querySelectorAll("#cosmalyth-system-switcher button")
        .forEach(item => {
          item.style.borderColor = "#50658c";
        });

      button.style.borderColor = "#7de1ff";

      buildSystem();
    });

    bar.appendChild(button);
  });

  if (getComputedStyle(host).position === "static") {
    host.style.position = "relative";
  }

  host.appendChild(bar);
}

function updateMissions() {
  const list = document.querySelector("#missionList");

  if (!list) return;

  list.innerHTML = "";

  let completed = 0;

  const state = {
    selected,
    discovered: [...discovered],
    mass: physics.mass,
    gravity: physics.gravity,
    radius: physics.radius,
    speed
  };

  missions.forEach(mission => {
    const done = mission.check(state);

    if (done) completed++;

    const row = document.createElement("div");

    row.className = `mission ${done ? "completed" : ""}`;

    row.textContent =
      `${done ? "✓" : "○"} ${mission.title} — ${mission.detail}`;

    list.appendChild(row);
  });

  const missionCount = document.querySelector("#missionCount");

  if (missionCount) {
    missionCount.textContent = `${completed}/${missions.length}`;
  }

  const discoveryCount = document.querySelector("#discoveryCount");

  if (discoveryCount) {
    discoveryCount.textContent = discovered.size;
  }
}

function updatePhysicsLabels() {
  const set = (id, value) => {
    const element = document.querySelector(id);

    if (element) {
      element.textContent = value;
    }
  };

  set("#massValue", `${physics.mass.toFixed(2)}×`);
  set("#gravityValue", `${physics.gravity.toFixed(2)}×`);
  set("#radiusValue", `${physics.radius.toFixed(0)}×`);
  set("#speedLabel", `${speed.toFixed(1)}×`);

  let message =
    `Effective stellar gravity: ${physics.strength.toFixed(2)}×.`;

  if (physics.engulfed.size) {
    message += ` Engulfed: ${[...physics.engulfed].join(", ")}.`;
  }

  set("#experimentResult", message);
}

function bindSlider(id, callback) {
  const element = document.querySelector(`#${id}`);

  if (!element) return;

  element.addEventListener("input", () => {
    callback(Number(element.value));
    updatePhysicsLabels();
    updateMissions();
  });
}

bindSlider("sunMass", value => {
  physics.setMass(value);
});

bindSlider("gravity", value => {
  physics.setGravity(value);
});

bindSlider("sunRadius", value => {
  physics.setRadius(value);
});

bindSlider("speed", value => {
  speed = Math.min(20, Math.max(0, value));
});

const discoverButton = document.querySelector("#discoverButton");

if (discoverButton) {
  discoverButton.addEventListener("click", () => {
    if (selected === "sun") return;

    discovered.add(selected);

    updatePanel(selected);
    updateMissions();
  });
}

const pauseButton = document.querySelector("#pauseSimulation");

if (pauseButton) {
  pauseButton.addEventListener("click", event => {
    paused = !paused;

    event.currentTarget.textContent = paused
      ? "▶ RESUME"
      : "Ⅱ PAUSE";
  });
}

const orbitButton = document.querySelector("#toggleOrbits");

if (orbitButton) {
  orbitButton.addEventListener("click", event => {
    showOrbits = !showOrbits;

    Object.values(orbitMeshes).forEach(orbit => {
      orbit.visible = showOrbits;
    });

    event.currentTarget.classList.toggle("active", showOrbits);
  });
}

const resetButton = document.querySelector("#resetPhysics");

if (resetButton) {
  resetButton.addEventListener("click", () => {
    physics.reset();

    speed = 1;

    const speedInput = document.querySelector("#speed");

    if (speedInput) {
      speedInput.value = 1;
    }

    updatePhysicsLabels();
  });
}

const resetAllButton = document.querySelector("#resetAll");

if (resetAllButton) {
  resetAllButton.addEventListener("click", () => {
    physics.reset();
    discovered.clear();

    selectBody("sun");
    updateMissions();
  });
}

const focusSunButton = document.querySelector("#focusSun");

if (focusSunButton) {
  focusSunButton.addEventListener("click", () => {
    selectBody("sun");
  });
}

const focusSystemButton = document.querySelector("#focusSystem");

if (focusSystemButton) {
  focusSystemButton.addEventListener("click", () => {
    controls.target.set(0, 0, 0);

    const max = Math.max(
      30,
      ...bodies.map(planet => scaledDistance(planet))
    );

    camera.position.set(0, max * 0.55, max * 0.95);
  });
}

// Select a planet by clicking it in the 3D view.
renderer.domElement.addEventListener("pointerdown", event => {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  pointer.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(
    Object.values(planetMeshes),
    true
  );

  if (hits.length) {
    let object = hits[0].object;

    while (object && !object.userData.planetId) {
      object = object.parent;
    }

    if (object) {
      selectBody(object.userData.planetId);
    }
  }
});

function resize() {
  const width = Math.max(1, space.clientWidth);
  const height = Math.max(1, space.clientHeight);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

new ResizeObserver(resize).observe(space);
resize();

function animate(time) {
  requestAnimationFrame(animate);

  if (!lastTime) {
    lastTime = time;
  }

  const realDelta = Math.min(
    (time - lastTime) / 1000,
    0.05
  );

  lastTime = time;

  if (!paused && speed > 0) {
    physics.step(realDelta * 0.035 * speed);
  }

  const simulatedPlanets = physics.planets;

  bodies.forEach(planet => {
    const body = simulatedPlanets.find(
      item => item.id === planet.id
    );

    const mesh = planetMeshes[planet.id];

    if (!body || !mesh) return;

    mesh.position.set(
      body.position[0] * 10,
      body.position[1] * 10,
      body.position[2] * 10
    );

    mesh.rotation.y += realDelta * 0.12;

    mesh.visible = !physics.engulfed.has(planet.id);

    const heat = body.heat || 0;

    mesh.material.emissive.setRGB(
      heat * 0.9,
      heat * 0.18,
      0
    );

    mesh.material.emissiveIntensity = heat * 1.8;
  });

  if (starFx) {
    starFx.update(time * 0.001);
  }

  const elapsed = document.querySelector("#elapsed");

  if (elapsed) {
    elapsed.textContent =
      `${physics.elapsed.toFixed(3)} years`;
  }

  controls.update();
  renderer.render(scene, camera);

  elapsedUI += realDelta;

  if (elapsedUI > 0.6) {
    elapsedUI = 0;

    updatePhysicsLabels();
    updateMissions();
  }
}

injectSystemSelector();
buildSystem();

const feed = document.querySelector("#knowledgeFeed");

if (feed && activeSystem === "solar") {
  cosmicFacts.slice(0, 4).forEach(fact => {
    const item = document.createElement("div");

    item.className = "knowledge-item";
    item.textContent = `✦ ${fact}`;

    feed.appendChild(item);
  });
}

requestAnimationFrame(animate);
