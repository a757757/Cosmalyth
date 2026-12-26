const G = 4 * Math.PI * Math.PI;
const SOLAR_RADIUS_AU = 0.00465047;

export class SolarPhysics {
  constructor(planetData, starMass = 1, starRadius = 1) {
    this.source = planetData;
    this.planets = [];
    this.mass = starMass;
    this.gravity = 1;
    this.radius = starRadius;
    this.elapsed = 0;
    this.engulfed = new Set();

    this.setBodies(planetData, starMass, starRadius);
  }

  setBodies(planetData, starMass = 1, starRadius = 1) {
    this.source = planetData;
    this.mass = starMass;
    this.radius = starRadius;
    this.elapsed = 0;
    this.engulfed.clear();

    this.planets = planetData.map(p => {
      const a = Math.max(0.001, p.distance);
      const angle = Math.random() * Math.PI * 2;
      const inc = (p.inclination || 0) * Math.PI / 180;
      const orbitalSpeed = Math.sqrt(G * this.mass / a);

      const position = [
        a * Math.cos(angle),
        a * Math.sin(angle) * Math.sin(inc),
        a * Math.sin(angle) * Math.cos(inc)
      ];

      const velocity = [
        -Math.sin(angle) * orbitalSpeed,
        Math.cos(angle) * orbitalSpeed * Math.sin(inc),
        Math.cos(angle) * orbitalSpeed * Math.cos(inc)
      ];

      return {
        id: p.id,
        position,
        velocity,
        initialPosition: [...position],
        initialVelocity: [...velocity],
        heat: 0,
        destroyed: false
      };
    });
  }

  get strength() {
    return this.mass * this.gravity;
  }

  acceleration(position) {
    const r = Math.max(0.0001, Math.hypot(...position));
    const factor = -G * this.strength / (r * r * r);

    return position.map(v => v * factor);
  }

  step(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;

    // Prevent large catch-up calculations that could freeze the browser.
    const safeDt = Math.min(dt, 0.004);
    const maxStep = 0.00004;

    const steps = Math.min(
      100,
      Math.max(1, Math.ceil(safeDt / maxStep))
    );

    const h = safeDt / steps;
    const starSurface = Math.max(
      0.0001,
      this.radius * SOLAR_RADIUS_AU
    );

    for (let s = 0; s < steps; s++) {
      for (const p of this.planets) {
        if (this.engulfed.has(p.id)) continue;

        const a0 = this.acceleration(p.position);

        const next = p.position.map(
          (v, i) => v + p.velocity[i] * h + 0.5 * a0[i] * h * h
        );

        const a1 = this.acceleration(next);

        p.velocity = p.velocity.map(
          (v, i) => v + 0.5 * (a0[i] + a1[i]) * h
        );

        p.position = next;

        const distance = Math.hypot(...p.position);

        // Visual heating indicator, not a complete atmospheric model.
        const heatStart = Math.max(starSurface * 2.5, 0.025);

        p.heat = Math.max(
          0,
          Math.min(
            1,
            (heatStart - distance) /
              Math.max(0.0001, heatStart - starSurface)
          )
        );

        if (distance <= starSurface) {
          this.engulfed.add(p.id);
          p.destroyed = true;
          p.heat = 1;
        }
      }

      this.elapsed += h;
    }
  }

  setMass(value) {
    this.mass = Math.max(0.05, Number(value) || 1);
  }

  setGravity(value) {
    this.gravity = Math.max(0.05, Number(value) || 1);
  }

  setRadius(value) {
    this.radius = Math.max(0.1, Number(value) || 1);
  }

  reset() {
    this.mass = 1;
    this.gravity = 1;
    this.radius = 1;
    this.elapsed = 0;
    this.engulfed.clear();

    for (const p of this.planets) {
      p.position = [...p.initialPosition];
      p.velocity = [...p.initialVelocity];
      p.heat = 0;
      p.destroyed = false;
    }
  }

  resetOrbits() {
    this.reset();
  }

  getState() {
    return {
      mass: this.mass,
      gravity: this.gravity,
      radius: this.radius,
      elapsed: this.elapsed,
      strength: this.strength,
      engulfed: [...this.engulfed]
    };
  }
}
