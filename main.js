import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { planets, missions, cosmicFacts } from "./data.js";
import { SolarPhysics } from "./physics.js";

const space = document.querySelector("#space");
const physics = new SolarPhysics(planets);

let selected = "sun";
let speed = 1;
let paused = false;
let showOrbits = true;
let discovered = new Set();
let meshes = {};
let orbitLines = {};
let lastTime = 0;
let elapsedFrame = 0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02040d);
scene.fog = new THREE.FogExp2(0x02040d, 0.00035);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
camera.position.set(0, 65, 115);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
space.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 8;
controls.maxDistance = 450;
controls.target.set(0, 0, 0);

scene.add(new THREE.AmbientLight(0x667799, 0.65));

const sunLight = new THREE.PointLight(0xffd69a, 2400, 0, 1.4);
scene.add(sunLight);

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(2.8, 48, 48),
  new THREE.MeshBasicMaterial({ color: 0xffbd55 })
);
scene.add(sun);

const sunGlow = new THREE.Mesh(
  new THREE.SphereGeometry(3.7, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0xff9b37,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide
  })
);
scene.add(sunGlow);

function createStars() {
  const count = 5500;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const radius = 250 + Math.random() * 900;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xdce8ff,
    size: 1.15,
    sizeAttenuation: true
  });

  scene.add(new THREE.Points(geometry, material));
}

createStars();

function makeOrbit(radius, inclination, color = 0x627cae) {
  const points = [];
  const tilt = THREE.MathUtils.degToRad(inclination);

  for (let i = 0; i <= 256; i++) {
    const a = (i / 256) * Math.PI * 2;
    points.push(new THREE.Vector3(
      Math.cos(a) * radius * 10,
      Math.sin(a) * Math.sin(tilt) * radius * 10,
      Math.sin(a) * Math.cos(tilt) * radius * 10
    ));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.35
  });

  return new THREE.Line(geometry, material);
}

function createPlanet(p) {
  const material = new THREE.MeshStandardMaterial({
    color: p.color,
    roughness: 0.85,
    metalness: 0.02
  });

  const geometry = new THREE.SphereGeometry(p.size, 40, 40);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.planetId = p.id;
  scene.add(mesh);
  meshes[p.id] = mesh;

  const orbit = makeOrbit(p.distance, p.inclination);
  scene.add(orbit);
  orbitLines[p.id] = orbit;

  if (p.id === "saturn") {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 2.05, 96),
      new THREE.MeshStandardMaterial({
        color: 0xc9b68c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
        roughness: 0.9
      })
    );
    ring.rotation.x = Math.PI / 2.35;
    mesh.add(ring);
  }

  if (p.id === "earth") {
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(p.size * 1.13, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0x65baff,
        transparent: true,
        opacity: 0.12,
        side: THREE.BackSide
      })
    );
    mesh.add(atmosphere);
  }
}

planets.forEach(createPlanet);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerdown", event => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(Object.values(meshes));

  if (hits.length) selectPlanet(hits[0].object.userData.planetId);
});

function resize() {
  const width = space.clientWidth;
  const height = space.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

new ResizeObserver(resize).observe(space);
resize();

function updatePlanetPanel(id) {
  const p = planets.find(x => x.id === id);

  if (!p) {
    document.querySelector("#planetType").textContent = "STAR";
    document.querySelector("#planetName").textContent = "The Sun";
    document.querySelector("#planetIntro").textContent =
      "The star at the centre of our Solar System.";
    document.querySelector("#planetFacts").innerHTML = `
      <div class="fact-cell"><span>DIAMETER</span><strong>1.39 million km</strong></div>
      <div class="fact-cell"><span>MASS</span><strong>1.99 × 10³⁰ kg</strong></div>
      <div class="fact-cell"><span>SURFACE TEMP.</span><strong>About 5,500°C</strong></div>
      <div class="fact-cell"><span>AGE</span><strong>About 4.6 billion years</strong></div>`;
    document.querySelector("#planetFunFact").textContent =
      "The Sun contains about 99.86% of the total mass of the Solar System.";
    document.querySelector("#planetDescription").textContent =
      "The Sun is a G-type main-sequence star. Its energy comes from nuclear fusion in its core, where hydrogen nuclei combine to form helium. Energy travels outward through the star before escaping as light and other forms of radiation. The Sun's gravity holds the planets, asteroids and comets in their orbits.";
    document.querySelector("#moonInfo").textContent =
      "The Sun has no moons. It is the central star around which the planets orbit.";
    document.querySelector("#discoverButton").style.display = "none";
    return;
  }

  document.querySelector("#planetType").textContent = p.type;
  document.querySelector("#planetName").textContent = p.name;
  document.querySelector("#planetIntro").textContent = p.intro;

  const facts = [
    ["DIAMETER", p.diameter],
    ["MASS", p.mass],
    ["GRAVITY", p.gravity],
    ["TEMPERATURE", p.temperature],
    ["ROTATION", p.rotation],
    ["ATMOSPHERE", p.atmosphere],
    ["MOONS", p.moons],
    ["RINGS", p.rings]
  ];

  document.querySelector("#planetFacts").innerHTML = facts.map(([a, b]) => `
    <div class="fact-cell">
      <span>${a}</span><strong>${b}</strong>
    </div>
  `).join("");

  document.querySelector("#planetFunFact").textContent = p.fact;
  document.querySelector("#planetDescription").textContent = p.description;
  document.querySelector("#moonInfo").textContent = p.moonsText;

  const button = document.querySelector("#discoverButton");
  button.style.display = "block";
  button.textContent = discovered.has(id) ? "DISCOVERY RECORDED ✓" : "MARK AS DISCOVERED ✦";
  button.classList.toggle("done", discovered.has(id));

  renderExtraFacts(p);
}

function renderExtraFacts(p) {
  const feed = document.querySelector("#knowledgeFeed");
  feed.innerHTML = "";

  const history = document.createElement("div");
  history.className = "knowledge-item";
  history.innerHTML = `<strong>EXPLORATION HISTORY</strong><br>${p.history}`;
  feed.appendChild(history);

  p.extra.forEach((fact, i) => {
    const item = document.createElement("div");
    item.className = "knowledge-item";
    item.textContent = `✦ ${fact}`;
    feed.appendChild(item);
  });
}

function selectPlanet(id) {
  selected = id;
  updatePlanetPanel(id);

  document.querySelectorAll("#planetPicker button").forEach(button => {
    button.classList.toggle("selected", button.dataset.id === id);
  });

  updateMissions();
}

function buildPlanetPicker() {
  const picker = document.querySelector("#planetPicker");

  const sunButton = document.createElement("button");
  sunButton.textContent = "☀ Sun";
  sunButton.dataset.id = "sun";
  sunButton.onclick = () => selectPlanet("sun");
  picker.appendChild(sunButton);

  planets.forEach(p => {
    const button = document.createElement("button");
    button.textContent = p.name;
    button.dataset.id = p.id;
    button.onclick = () => selectPlanet(p.id);
    picker.appendChild(button);
  });
}

buildPlanetPicker();

document.querySelector("#discoverButton").addEventListener("click", () => {
  if (selected === "sun") return;
  discovered.add(selected);
  updatePlanetPanel(selected);
  updateMissions();
});

function updateMissions() {
  const state = {
    selected,
    discovered: [...discovered],
    mass: physics.mass,
    gravity: physics.gravity,
    radius: physics.radius,
    speed
  };

  const list = document.querySelector("#missionList");
  list.innerHTML = "";

  let completed = 0;

  missions.forEach(mission => {
    const done = mission.check(state);
    if (done) completed++;

    const row = document.createElement("div");
    row.className = `mission ${done ? "completed" : ""}`;

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = done;
    check.disabled = true;

    const content = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = mission.title;

    const detail = document.createElement("small");
    detail.textContent = mission.detail;

    content.append(title, detail);
    row.append(check, content);
    list.appendChild(row);
  });

  document.querySelector("#missionCount").textContent = `${completed}/${missions.length}`;
  document.querySelector("#discoveryCount").textContent = discovered.size;
}

function updatePhysicsLabels() {
  document.querySelector("#massValue").textContent = `${physics.mass.toFixed(2)}×`;
  document.querySelector("#gravityValue").textContent = `${physics.gravity.toFixed(2)}×`;
  document.querySelector("#radiusValue").textContent = `${physics.radius.toFixed(0)}×`;
  document.querySelector("#speedLabel").textContent = `${speed.toFixed(1)}×`;

  const strength = physics.strength;
  let message = `Effective solar gravity: ${strength.toFixed(2)} times the standard setting. `;

  if (strength > 1.05) {
    message += "The planets are experiencing stronger inward acceleration. With their original velocities, their orbital paths are changing and may become more elliptical or lead to a collision with the star.";
  } else if (strength < 0.95) {
    message += "The planets are experiencing weaker inward acceleration. Their original velocities may now carry them into wider or unbound trajectories.";
  } else {
    message += "Gravity is close to the standard setting.";
  }

  if (physics.radius > 1) {
    const radiusAU = physics.radius * 0.00465047;
    message += ` The star's surface radius is now about ${radiusAU.toFixed(3)} AU.`;
  }

  if (physics.engulfed.size) {
    message += ` Engulfed planets: ${[...physics.engulfed].join(", ")}.`;
  }

  document.querySelector("#experimentResult").textContent = message;
}

function bindSlider(id, callback) {
  const slider = document.querySelector(`#${id}`);
  slider.addEventListener("input", () => {
    callback(Number(slider.value));
    updatePhysicsLabels();
    updateMissions();
  });
}

bindSlider("sunMass", value => {
  physics.setMass(value);
  updateSunAppearance();
});

bindSlider("gravity", value => physics.setGravity(value));

bindSlider("sunRadius", value => {
  physics.setRadius(value);
  updateSunAppearance();
});

bindSlider("speed", value => {
  speed = value;
  updatePhysicsLabels();
  updateMissions();
});

function updateSunAppearance() {
  const visualRadius = Math.max(2.8, physics.radius * 0.00465047 * 8);
  sun.scale.setScalar(visualRadius / 2.8);
  sunGlow.scale.setScalar(visualRadius / 2.8);
}

function resetPhysics() {
  physics.reset();
  document.querySelector("#sunMass").value = 1;
  document.querySelector("#gravity").value = 1;
  document.querySelector("#sunRadius").value = 1;
  speed = 1;
  document.querySelector("#speed").value = 1;
  updateSunAppearance();
  updatePhysicsLabels();
  updateMissions();
}

document.querySelector("#resetPhysics").addEventListener("click", resetPhysics);

document.querySelector("#resetAll").addEventListener("click", () => {
  resetPhysics();
  discovered.clear();
  selectPlanet("sun");
  updateMissions();
});

document.querySelector("#pauseSimulation").addEventListener("click", event => {
  paused = !paused;
  event.currentTarget.textContent = paused ? "▶ RESUME" : "Ⅱ PAUSE";
});

document.querySelector("#toggleOrbits").addEventListener("click", event => {
  showOrbits = !showOrbits;
  Object.values(orbitLines).forEach(line => line.visible = showOrbits);
  event.currentTarget.classList.toggle("active", showOrbits);
});

document.querySelector("#focusSun").addEventListener("click", () => {
  controls.target.set(0, 0, 0);
  camera.position.set(0, 16, 30);
});

document.querySelector("#focusSystem").addEventListener("click", () => {
  controls.target.set(0, 0, 0);
  camera.position.set(0, 65, 115);
});

const knowledgeFeed = document.querySelector("#knowledgeFeed");
cosmicFacts.slice(0, 4).forEach(fact => {
  const item = document.createElement("div");
  item.className = "knowledge-item";
  item.textContent = `✦ ${fact}`;
  knowledgeFeed.appendChild(item);
});

function animate(time) {
  requestAnimationFrame(animate);

  if (!lastTime) lastTime = time;
  const realDelta = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  if (!paused && speed > 0) {
    // One real second represents 0.035 simulated years at 1×.
    physics.step(realDelta * 0.035 * speed);
  }

  for (const p of planets) {
    const body = physics.planets.find(x => x.id === p.id);
    const mesh = meshes[p.id];

    if (!body || !mesh) continue;

    mesh.position.set(
      body.position[0] * 10,
      body.position[1] * 10,
      body.position[2] * 10
    );

    mesh.rotation.y += realDelta * 0.15;

    const destroyed = physics.engulfed.has(p.id);
    mesh.visible = !destroyed;
  }

  document.querySelector("#elapsed").textContent =
    `${physics.elapsed.toFixed(2)} years`;

  sun.rotation.y += realDelta * 0.06;
  sunGlow.rotation.y -= realDelta * 0.02;

  controls.update();
  renderer.render(scene, camera);

  elapsedFrame += realDelta;
  if (elapsedFrame > 0.5) {
    elapsedFrame = 0;
    updatePhysicsLabels();
    updateMissions();
  }
}

selectPlanet("sun");
updatePhysicsLabels();
updateMissions();
animate(0);
