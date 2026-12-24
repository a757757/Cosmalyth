import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { SolarSystem } from "./solar-system.js";
import { PlanetExplorer } from "./planet-explorer.js";
import { PhysicsLab } from "./physics-lab.js";
import { Education } from "./education.js";
import { Missions } from "./missions.js";
import { Advertising } from "./ads.js";

const sceneElement = document.getElementById("scene");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030711);
scene.fog = new THREE.FogExp2(0x030711, 0.0017);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 25, 38);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

sceneElement.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight(0x7c9fc7, 0.35);
scene.add(ambient);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 3;
controls.maxDistance = 100;
controls.maxPolarAngle = Math.PI * 0.88;
controls.target.set(0, 0, 0);
controls.enablePan = true;

const notify = message => {
  const element = document.getElementById("notification");
  element.textContent = message;
  element.classList.add("visible");

  clearTimeout(notify.timeout);
  notify.timeout = setTimeout(() => {
    element.classList.remove("visible");
  }, 2200);
};

const solarSystem = new SolarSystem(scene);

const explorer = new PlanetExplorer({
  camera,
  controls,
  solarSystem,
  notify
});

const physicsLab = new PhysicsLab(solarSystem, notify);
const education = new Education(index => explorer.select(index));
const missions = new Missions(notify);
const advertising = new Advertising();

const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let selectedSpeed = 1;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  solarSystem.update(delta);
  explorer.update();
  controls.update();

  renderer.render(scene, camera);
}

animate();

function selectPlanetFromPointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(solarSystem.getObjects());

  if (hits.length > 0) {
    const index = hits[0].object.userData.planetIndex;
    if (Number.isInteger(index)) explorer.select(index);
  }
}

let pointerDown = null;

renderer.domElement.addEventListener("pointerdown", event => {
  pointerDown = {
    x: event.clientX,
    y: event.clientY,
    time: Date.now()
  };
});

renderer.domElement.addEventListener("pointerup", event => {
  if (!pointerDown) return;

  const distance = Math.hypot(
    event.clientX - pointerDown.x,
    event.clientY - pointerDown.y
  );

  if (distance < 7 && Date.now() - pointerDown.time < 500) {
    selectPlanetFromPointer(event);
  }

  pointerDown = null;
});

document.getElementById("enter-button").addEventListener("click", () => {
  document.getElementById("intro").classList.add("dismissed");
  notify("COSMIC EXPLORATION INITIALISED");
});

document.getElementById("pause-button").addEventListener("click", event => {
  solarSystem.setPaused(!solarSystem.paused);
  event.currentTarget.textContent = solarSystem.paused ? "▶" : "Ⅱ";
  notify(solarSystem.paused ? "SIMULATION PAUSED" : "SIMULATION RESUMED");
});

document.querySelectorAll(".speed-button").forEach(button => {
  button.addEventListener("click", () => {
    selectedSpeed = Number(button.dataset.speed);
    solarSystem.setSpeed(selectedSpeed);

    document.querySelectorAll(".speed-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });
  });
});

document.getElementById("close-planet").addEventListener("click", () => {
  explorer.returnToSystem();
});

document.getElementById("return-system").addEventListener("click", () => {
  explorer.returnToSystem();
});

document.getElementById("planet-features").addEventListener("click", event => {
  const button = event.target.closest("[data-feature]");
  if (button) explorer.discoverFeature(Number(button.dataset.feature));
});

function closePanels() {
  ["lab-panel", "missions-panel", "explorer-panel"].forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });
}

document.querySelectorAll(".nav-button").forEach(button => {
  button.addEventListener("click", () => {
    const view = button.dataset.view;

    document.querySelectorAll(".nav-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    closePanels();

    if (view === "system") {
      explorer.returnToSystem();
    }

    if (view === "explorer") {
      document.getElementById("explorer-panel").classList.remove("hidden");
    }

    if (view === "laboratory") {
      document.getElementById("lab-panel").classList.remove("hidden");
    }

    if (view === "missions") {
      document.getElementById("missions-panel").classList.remove("hidden");
    }
  });
});

document.querySelectorAll("[data-close-panel]").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.closePanel).classList.add("hidden");
  });
});

document.getElementById("menu-button").addEventListener("click", () => {
  notify("SELECT A DISCOVERY MODE BELOW");
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clock.stop();
  } else {
    clock.start();
  }
});

window.addEventListener("error", event => {
  console.error("COSMALYTH error:", event.message);
});

console.info("COSMALYTH scientific exploration system initialised.");
