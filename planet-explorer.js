import * as THREE from "three";
import { PLANETS } from "./solar-system.js";

export class PlanetExplorer {
  constructor({ camera, controls, solarSystem, notify }) {
    this.camera = camera;
    this.controls = controls;
    this.solarSystem = solarSystem;
    this.notify = notify;
    this.selected = null;
    this.originalCamera = camera.position.clone();
    this.originalTarget = controls.target.clone();
    this.destination = null;
    this.destinationTarget = null;
  }

  select(index) {
    const body = this.solarSystem.getPlanet(index);
    if (!body) return;

    this.selected = body;
    const data = body.data;

    document.getElementById("planet-name").textContent = data.name.toUpperCase();
    document.getElementById("planet-description").textContent = data.description;

    const stats = [
      ["MASS", data.mass],
      ["GRAVITY", data.gravity],
      ["DIAMETER", data.diameter],
      ["TEMPERATURE", data.temperature],
      ["MOONS", data.moons],
      ["ORBIT", `${data.period.toLocaleString()} Earth days`]
    ];

    document.getElementById("planet-stats").innerHTML = stats.map(([label, value]) => `
      <div class="stat-item">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `).join("");

    document.getElementById("planet-features").innerHTML = data.features.map((feature, i) => `
      <button class="feature-button" data-feature="${i}">
        ◇ ${feature}
      </button>
    `).join("");

    document.getElementById("planet-panel").classList.remove("hidden");
    document.getElementById("scene-label").querySelector("strong").textContent =
      `${data.name.toUpperCase()} ANALYSIS`;

    this.zoomTo(body.mesh);
    this.notify(`${data.name.toUpperCase()} SELECTED`);
  }

  zoomTo(object) {
    const position = new THREE.Vector3();
    object.getWorldPosition(position);

    const direction = new THREE.Vector3()
      .subVectors(this.camera.position, position)
      .normalize();

    const distance = Math.max(3.2, object.geometry.parameters.radius * 5.5);

    this.destinationTarget = position.clone();
    this.destination = position.clone().add(direction.multiplyScalar(distance));
  }

  returnToSystem() {
    this.selected = null;
    this.destinationTarget = new THREE.Vector3(0, 0, 0);
    this.destination = new THREE.Vector3(0, 25, 38);

    document.getElementById("planet-panel").classList.add("hidden");
    document.getElementById("scene-label").querySelector("strong").textContent =
      "SOLAR SYSTEM";
  }

  update() {
    if (!this.destination || !this.destinationTarget) return;

    this.camera.position.lerp(this.destination, 0.035);
    this.controls.target.lerp(this.destinationTarget, 0.035);

    if (
      this.camera.position.distanceTo(this.destination) < 0.12 &&
      this.controls.target.distanceTo(this.destinationTarget) < 0.12
    ) {
      this.camera.position.copy(this.destination);
      this.controls.target.copy(this.destinationTarget);
      this.destination = null;
      this.destinationTarget = null;
    }
  }

  discoverFeature(index) {
    if (!this.selected) return;

    const feature = this.selected.data.features[index];
    if (feature) {
      this.notify(`DISCOVERY: ${feature.toUpperCase()}`);
    }
  }
}
