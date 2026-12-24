export class PhysicsLab {
  constructor(solarSystem, notify) {
    this.solarSystem = solarSystem;
    this.notify = notify;

    this.values = {
      sunMass: 1,
      gravity: 1,
      brightness: 1,
      planetMass: 1
    };

    this.connect();
  }

  connect() {
    const inputs = {
      "star-mass": "sunMass",
      "gravity-strength": "gravity",
      "star-brightness": "brightness",
      "planet-mass": "planetMass"
    };

    Object.entries(inputs).forEach(([id, key]) => {
      const input = document.getElementById(id);

      input.addEventListener("input", () => {
        this.values[key] = Number(input.value);
        this.updateDisplay();
        this.apply();
      });
    });

    document.getElementById("reset-physics").addEventListener("click", () => {
      this.reset();
    });
  }

  apply() {
    this.solarSystem.setParameters(this.values);
    this.updateExplanation();
  }

  updateDisplay() {
    const pairs = [
      ["star-mass-value", this.values.sunMass],
      ["gravity-value", this.values.gravity],
      ["brightness-value", this.values.brightness],
      ["planet-mass-value", this.values.planetMass]
    ];

    pairs.forEach(([id, value]) => {
      document.getElementById(id).textContent = `${value.toFixed(2)}×`;
    });
  }

  updateExplanation() {
    const note = document.getElementById("physics-explanation");

    if (this.values.sunMass !== 1) {
      note.textContent =
        "Changing the central star's mass changes its gravitational influence. In this simplified model, orbital speeds and periods respond to the changed central mass.";
    } else if (this.values.gravity !== 1) {
      note.textContent =
        "This is a hypothetical gravity-strength multiplier. It changes the model's effective gravitational strength and orbital motion.";
    } else if (this.values.brightness !== 1) {
      note.textContent =
        "Changing brightness alters the displayed light output. Brightness alone does not change the star's gravitational pull.";
    } else if (this.values.planetMass !== 1) {
      note.textContent =
        "Planet mass is changed as an experimental property. In this simplified Sun-centred model, the planet's orbit is not automatically changed by its own mass. Real multi-body gravitational effects are more complex.";
    } else {
      note.textContent =
        "The system is using its default educational parameters. Change a variable to investigate its effects.";
    }
  }

  reset() {
    this.values = {
      sunMass: 1,
      gravity: 1,
      brightness: 1,
      planetMass: 1
    };

    document.getElementById("star-mass").value = 1;
    document.getElementById("gravity-strength").value = 1;
    document.getElementById("star-brightness").value = 1;
    document.getElementById("planet-mass").value = 1;

    this.updateDisplay();
    this.apply();
    this.notify("REAL SOLAR SYSTEM SETTINGS RESTORED");
  }
}
