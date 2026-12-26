// Rounded reference data for known exoplanet systems.
// Unknown properties are labelled unknown rather than invented.

export const exoplanetSystems = {
  proxima: {
    id: "proxima",
    name: "Proxima Centauri",
    subtitle: "Nearest known stellar neighbour",
    distance: "About 4.24 light-years",

    star: {
      name: "Proxima Centauri",
      mass: 0.12,
      radius: 0.154,
      color: 0xff6038,
      size: 2.0,
      temperature: "About 3,000 K"
    },

    planets: [
      {
        id: "proxima-d",
        name: "Proxima d",
        type: "CONFIRMED EXOPLANET",
        distance: 0.029,
        period: 5.12,
        size: 0.16,
        color: 0x9c8d82,
        inclination: 0,
        diameter: "Unknown",
        mass: "Minimum mass about 0.26 Earth masses",
        gravity: "Unknown",
        temperature: "Unknown",
        atmosphere: "Unknown",
        moons: "Unknown",
        rings: "Unknown",
        rotation: "Unknown",
        intro: "A small planet on a very short-period orbit.",
        description: "Proxima d is a low-mass planet detected through its gravitational influence on its star. Its radius, atmosphere and surface conditions are not currently established.",
        fact: "Its orbital period is only about five Earth days.",
        history: "Detected using precision radial-velocity measurements.",
        moonsText: "No moons have been confirmed."
      },
      {
        id: "proxima-b",
        name: "Proxima b",
        type: "CONFIRMED EXOPLANET",
        distance: 0.0485,
        period: 11.186,
        size: 0.23,
        color: 0x8c9a9b,
        inclination: 0,
        diameter: "Unknown",
        mass: "Minimum mass about 1.27 Earth masses",
        gravity: "Unknown",
        temperature: "Unknown; depends on atmosphere and reflectivity",
        atmosphere: "Unknown",
        moons: "Unknown",
        rings: "Unknown",
        rotation: "Unknown",
        intro: "A roughly Earth-mass planet in Proxima Centauri's temperate orbital region.",
        description: "Proxima b orbits within the region where liquid water could be possible under suitable atmospheric conditions. That does not establish that it has liquid water, an Earth-like climate or life. Its radius and atmospheric composition remain unknown.",
        fact: "Its year lasts about 11.2 Earth days.",
        history: "Identified using radial-velocity observations of Proxima Centauri.",
        moonsText: "No moons have been confirmed."
      }
    ],

    note: "The orbital layout is compressed for viewing. Planet sizes and surface appearance are illustrative, not observed."
  },

  trappist: {
    id: "trappist",
    name: "TRAPPIST-1",
    subtitle: "Seven known terrestrial-sized worlds",
    distance: "About 40 light-years",

    star: {
      name: "TRAPPIST-1",
      mass: 0.089,
      radius: 0.121,
      color: 0xff563d,
      size: 1.8,
      temperature: "About 2,550 K"
    },

    planets: [
      ["b", 0.0115, 1.51, 1.37],
      ["c", 0.0158, 2.42, 1.31],
      ["d", 0.0223, 4.05, 0.79],
      ["e", 0.0293, 6.10, 0.92],
      ["f", 0.0385, 9.21, 1.05],
      ["g", 0.0468, 12.35, 1.13],
      ["h", 0.0619, 18.77, 0.76]
    ].map(([letter, distance, period, radius], i) => ({
      id: `trappist-${letter}`,
      name: `TRAPPIST-1 ${letter}`,
      type: "CONFIRMED TERRESTRIAL-SIZED EXOPLANET",
      distance,
      period,
      size: 0.17 + radius * 0.045,
      color: [
        0x9a8175,
        0x9b9990,
        0x8e8e84,
        0x7c8d87,
        0x9b8b7d,
        0x8d807a,
        0xaaa49c
      ][i],
      inclination: 0,
      diameter: `About ${(radius * 12742).toFixed(0)} km (inferred radius)`,
      mass: "Measured; varies by planet",
      gravity: "Estimated from mass and radius",
      temperature: "Model-dependent; not directly measured",
      atmosphere: "Not securely established",
      moons: "None confirmed",
      rings: "Unknown",
      rotation: "Unknown",
      intro: "One of seven confirmed planets orbiting an ultracool dwarf star.",
      description: "TRAPPIST-1 is a compact system of seven known terrestrial-sized planets. Their sizes and masses have been studied, but surface conditions and atmospheric details remain uncertain. This visualization does not claim to show their real colours or landscapes.",
      fact: `Orbital period: about ${period} Earth days.`,
      history: "The system was revealed through transit observations and has been studied with space- and ground-based telescopes.",
      moonsText: "No moons have been confirmed."
    })),

    note: "Orbital distances are shown with a display scale. Planet textures are artistic placeholders; no surface images exist."
  },

  kepler: {
    id: "kepler",
    name: "Kepler-186",
    subtitle: "A five-planet system around a cool red dwarf",
    distance: "About 580 light-years",

    star: {
      name: "Kepler-186",
      mass: 0.48,
      radius: 0.47,
      color: 0xff7048,
      size: 2.1,
      temperature: "About 3,750 K"
    },

    planets: [
      ["b", 0.0343, 3.89, 1.07],
      ["c", 0.0561, 7.27, 1.25],
      ["d", 0.0871, 13.34, 1.40],
      ["e", 0.110, 22.41, 1.27],
      ["f", 0.432, 129.9, 1.11]
    ].map(([letter, distance, period, radius], i) => ({
      id: `kepler-186-${letter}`,
      name: `Kepler-186 ${letter}`,
      type: "CONFIRMED EXOPLANET",
      distance,
      period,
      size: 0.17 + radius * 0.045,
      color: [
        0x9b8278,
        0x8b8d91,
        0xa28a7a,
        0x8c9992,
        0x82918c
      ][i],
      inclination: 0,
      diameter: `About ${(radius * 12742).toFixed(0)} km (inferred radius)`,
      mass: "Not precisely established for all planets",
      gravity: "Unknown",
      temperature: "Model-dependent",
      atmosphere: "Unknown",
      moons: "Unknown",
      rings: "Unknown",
      rotation: "Unknown",
      intro: "A confirmed planet in the Kepler-186 planetary system.",
      description: "Kepler-186 contains five confirmed planets orbiting a cool M-dwarf star. Kepler-186 f is near Earth-sized and orbits in the star's habitable zone, where liquid water could be possible under suitable conditions. Habitability, atmosphere and surface water have not been confirmed.",
      fact: `Orbital period: about ${period} Earth days.`,
      history: "Discovered using transit observations from NASA's Kepler space telescope.",
      moonsText: "No moons have been confirmed."
    })),

    note: "The planet sizes are based on transit-radius estimates. Their visible surface details are not known."
  }
};
