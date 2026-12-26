const G = 4 * Math.PI * Math.PI;
const SOLAR_RADIUS_AU = 0.00465047;

export class SolarPhysics {
  constructor(planetData) {
    this.planets = planetData.map(p => {
      const a = p.distance;
      const angle = Math.random() * 0.015;
      const inc = p.inclination * Math.PI / 180;

      return {
        id: p.id,
        position: [
          a * Math.cos(angle),
          a * Math.sin(inc) * 0.15,
          a * Math.sin(angle)
        ],
        velocity: [
          -Math.sin(angle) * Math.sqrt(G / a),
          Math.cos(angle) * Math.sqrt(G / a) * Math.sin(inc),
          Math.cos(angle) * Math.sqrt(G / a)
        ],
        initialPosition: null,
        initialVelocity: null
      };
    });

    for (const p of this.planets) {
      p.initialPosition = [...p.position];
      p.initialVelocity = [...p.velocity];
    }

    this.mass = 1;
    this.gravity = 1;
    this.radius = 1;
    this.elapsed = 0;
    this.engulfed = new Set();
  }

  get strength() {
    return this.mass * this.gravity;
  }

  acceleration(position) {
    const r2 = position.reduce((sum, v) => sum + v * v, 0);
    const r = Math.sqrt(r2);
    const safeR = Math.max(r, 0.0001);
    const factor = -G * this.strength / (safeR * safeR * safeR);

    return position.map(v => v * factor);
  }

  step(dt) {
    // Velocity-Verlet integration, with small substeps for stability.
    const maxStep = 0.0005;
    const steps = Math.max(1, Math.ceil(Math.abs(dt) / maxStep));
    const h = dt / steps;

    for (let s = 0; s < steps; s++) {
      for (const p of this.planets) {
        if (this.engulfed.has(p.id)) continue;

        const a0 = this.acceleration(p.position);

        const nextPosition = p.position.map((v, i) =>
          v + p.velocity[i] * h + 0.5 * a0[i] * h * h
        );

        const a1 = this.acceleration(nextPosition);

        p.velocity = p.velocity.map((v, i) =>
          v + 0.5 * (a0[i] + a1[i]) * h
        );

        p.position = nextPosition;

        const distance = Math.hypot(...p.position);
        const starSurface = this.radius * SOLAR_RADIUS_AU;

        if (distance <= starSurface) {
          this.engulfed.add(p.id);
        }
      }

      this.elapsed += h;
    }
  }

  setMass(value) { this.mass = value; }
  setGravity(value) { this.gravity = value; }
  setRadius(value) { this.radius = value; }

  reset() {
    this.mass = 1;
    this.gravity = 1;
    this.radius = 1;
    this.elapsed = 0;
    this.engulfed.clear();

    for (const p of this.planets) {
      p.position = [...p.initialPosition];
      p.velocity = [...p.initialVelocity];
    }
  }

  resetOrbits() {
    for (const p of this.planets) {
      p.position = [...p.initialPosition];
      p.velocity = [...p.initialVelocity];
    }
    this.elapsed = 0;
    this.engulfed.clear();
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
