import { PLANETS } from "./solar-system.js";

export class Education {
  constructor(onSelect) {
    this.onSelect = onSelect;
    this.renderPlanetList();
  }

  renderPlanetList() {
    const list = document.getElementById("planet-list");

    list.innerHTML = PLANETS.map((planet, index) => `
      <button data-planet-index="${index}">
        <span>${String(index + 1).padStart(2, "0")}</span>
        ${planet.name.toUpperCase()}
        <span style="float:right;color:#78dfff">↗</span>
      </button>
    `).join("");

    list.querySelectorAll("[data-planet-index]").forEach(button => {
      button.addEventListener("click", () => {
        this.onSelect(Number(button.dataset.planetIndex));
      });
    });
  }

  compare(firstIndex, secondIndex) {
    const first = PLANETS[firstIndex];
    const second = PLANETS[secondIndex];

    if (!first || !second) return null;

    return {
      first: first.name,
      second: second.name,
      firstGravity: first.gravity,
      secondGravity: second.gravity,
      firstDiameter: first.diameter,
      secondDiameter: second.diameter,
      firstTemperature: first.temperature,
      secondTemperature: second.temperature
    };
  }

  getFacts(index) {
    return PLANETS[index] || null;
  }
}
