export const planets = [
  {
    id: "mercury", name: "Mercury", type: "TERRESTRIAL PLANET",
    color: 0xaaa49b, size: 0.24, distance: 0.387, period: 0.241,
    inclination: 7, rotation: "58.6 Earth days",
    diameter: "4,879 km", mass: "3.30 × 10²³ kg",
    gravity: "3.7 m/s²", temperature: "167°C average",
    atmosphere: "Extremely thin exosphere",
    moons: "0", rings: "None",
    intro: "The smallest planet, racing around the Sun faster than any other planet.",
    description: "Mercury is a rocky world with an enormous iron-rich core. Its surface is covered in craters, including the giant Caloris Basin. Because it has almost no atmosphere to retain heat, temperatures swing dramatically between day and night. Despite being closest to the Sun, it is not the hottest planet.",
    fact: "A day-night cycle on Mercury is extraordinarily long. One solar day lasts about 176 Earth days.",
    extra: [
      "Mercury is shrinking very slowly as its interior cools.",
      "Its magnetic field is weak but measurable.",
      "Water ice exists in permanently shadowed polar craters.",
      "Mercury has a large iron core relative to its size.",
      "The Caloris Basin is one of its most striking impact features.",
      "A spacecraft can use gravity assists to help reach Mercury."
    ],
    history: "NASA's MESSENGER spacecraft orbited Mercury and transformed our understanding of its geology and magnetic field. BepiColombo, a joint European-Japanese mission, is studying the planet.",
    moonsText: "Mercury has no natural moons."
  },
  {
    id: "venus", name: "Venus", type: "TERRESTRIAL PLANET",
    color: 0xe7b875, size: 0.43, distance: 0.723, period: 0.615,
    inclination: 3.4, rotation: "243 Earth days (retrograde)",
    diameter: "12,104 km", mass: "4.87 × 10²⁴ kg",
    gravity: "8.87 m/s²", temperature: "465°C average",
    atmosphere: "Mostly carbon dioxide",
    moons: "0", rings: "None",
    intro: "A brilliant world hidden beneath thick clouds and extreme heat.",
    description: "Venus has a crushing atmosphere and an intense greenhouse effect. Its clouds contain droplets of sulfuric acid. The surface is hot enough to melt lead. Venus rotates backwards compared with most planets, and its rotation is extremely slow.",
    fact: "Venus is hotter than Mercury even though Mercury is closer to the Sun.",
    extra: [
      "The atmospheric pressure at the surface is about 92 times Earth's.",
      "Venus rotates in the opposite direction to most planets.",
      "Its clouds reflect much of the sunlight that reaches it.",
      "A Venusian day is longer than its year.",
      "Its surface contains vast volcanic plains.",
      "Scientists investigate whether Venus may once have had liquid water."
    ],
    history: "The Soviet Venera landers returned the first images from another planet's surface. NASA's Magellan spacecraft mapped Venus using radar.",
    moonsText: "Venus has no natural moons."
  },
  {
    id: "earth", name: "Earth", type: "TERRESTRIAL PLANET",
    color: 0x3289d8, size: 0.46, distance: 1, period: 1,
    inclination: 0, rotation: "23 hours 56 minutes",
    diameter: "12,742 km", mass: "5.97 × 10²⁴ kg",
    gravity: "9.81 m/s²", temperature: "15°C average",
    atmosphere: "Nitrogen and oxygen",
    moons: "1", rings: "None",
    intro: "Our home: a dynamic world with liquid oceans and life.",
    description: "Earth is the only world currently known to support life. Its liquid-water oceans, protective atmosphere, magnetic field and active geology create a remarkable environment. Plate tectonics recycle crust and help regulate the long-term carbon cycle.",
    fact: "All known life exists on Earth, and the oceans cover about 71% of its surface.",
    extra: [
      "Earth's magnetic field helps shield the planet from charged particles.",
      "The Moon helps stabilise Earth's axial tilt.",
      "Earth's atmosphere is mostly nitrogen.",
      "The deepest known ocean trenches reach nearly 11 km below sea level.",
      "Earth's inner core is solid while its outer core is liquid.",
      "The planet's surface is constantly reshaped by plate tectonics."
    ],
    history: "Sputnik 1 began the space age in 1957. The Apollo missions took humans to the Moon, while thousands of satellites now study Earth.",
    moonsText: "One natural moon: the Moon. It influences tides and helps stabilise Earth's axial tilt."
  },
  {
    id: "mars", name: "Mars", type: "TERRESTRIAL PLANET",
    color: 0xd66b4b, size: 0.34, distance: 1.524, period: 1.881,
    inclination: 1.85, rotation: "24 hours 37 minutes",
    diameter: "6,779 km", mass: "6.42 × 10²³ kg",
    gravity: "3.71 m/s²", temperature: "-65°C average",
    atmosphere: "Thin, mostly carbon dioxide",
    moons: "2", rings: "None",
    intro: "The red planet: a world of ancient rivers, volcanoes and exploration.",
    description: "Mars has the largest volcano in the Solar System, Olympus Mons, and a canyon system called Valles Marineris. Evidence shows that liquid water flowed across its surface in the distant past. Today, robotic explorers investigate its rocks, climate and potential habitability.",
    fact: "Olympus Mons is about 22 km high, nearly three times the height of Mount Everest.",
    extra: [
      "Mars has seasons because its axis is tilted.",
      "Dust storms can grow to cover much of the planet.",
      "Its two small moons are Phobos and Deimos.",
      "Valles Marineris stretches thousands of kilometres.",
      "Ancient lake beds and river channels are visible from orbit.",
      "Mars has polar ice caps containing water ice and frozen carbon dioxide."
    ],
    history: "The Viking landers, Spirit, Opportunity, Curiosity and Perseverance have all helped investigate Mars. Ingenuity demonstrated powered flight in the thin Martian atmosphere.",
    moonsText: "Two moons: Phobos and Deimos. Phobos is slowly spiralling towards Mars."
  },
  {
    id: "jupiter", name: "Jupiter", type: "GAS GIANT",
    color: 0xd8a77c, size: 1.12, distance: 5.203, period: 11.862,
    inclination: 1.3, rotation: "About 9 hours 56 minutes",
    diameter: "139,820 km", mass: "1.90 × 10²⁷ kg",
    gravity: "24.79 m/s²", temperature: "-110°C cloud tops",
    atmosphere: "Hydrogen and helium",
    moons: "Many confirmed moons", rings: "Faint rings",
    intro: "The giant of the Solar System, with immense storms and dozens of moons.",
    description: "Jupiter is so massive that all the other planets could fit inside it. Its atmosphere contains colourful cloud bands, powerful jet streams and enormous storms. Beneath the clouds, pressure increases enormously, and hydrogen may become metallic.",
    fact: "The Great Red Spot is a gigantic storm that has been observed for centuries.",
    extra: [
      "Jupiter has a powerful magnetic field.",
      "Its moon Europa has a global ocean beneath an icy crust.",
      "Io is the most volcanically active known world.",
      "Ganymede is larger than the planet Mercury.",
      "Jupiter radiates more energy than it receives from the Sun.",
      "Its rapid rotation makes the planet visibly flattened at the poles."
    ],
    history: "Pioneer and Voyager flew past Jupiter. Galileo orbited it, and NASA's Juno spacecraft has studied its atmosphere, interior and magnetic field.",
    moonsText: "Famous moons include Io, Europa, Ganymede and Callisto. Each is a world with its own geology."
  },
  {
    id: "saturn", name: "Saturn", type: "GAS GIANT",
    color: 0xe5ca91, size: 0.94, distance: 9.537, period: 29.457,
    inclination: 2.49, rotation: "About 10.7 hours",
    diameter: "116,460 km", mass: "5.68 × 10²⁶ kg",
    gravity: "10.44 m/s²", temperature: "-140°C cloud tops",
    atmosphere: "Hydrogen and helium",
    moons: "Many confirmed moons", rings: "Extensive ring system",
    intro: "A spectacular giant surrounded by a vast system of icy rings.",
    description: "Saturn's rings are made mostly of countless particles of water ice, ranging from tiny grains to large chunks. The planet is less dense than water as a whole, although there is no giant ocean in which it could float. Its moon Titan has lakes and seas of liquid hydrocarbons.",
    fact: "Saturn's rings are enormous in width but remarkably thin compared with their diameter.",
    extra: [
      "Saturn's north pole has a striking hexagonal atmospheric jet stream.",
      "Enceladus sprays water-rich material into space.",
      "Titan has rivers, lakes and rain made of methane and ethane.",
      "The rings are divided into several named regions.",
      "Saturn's density is lower than water's average density.",
      "Its atmosphere contains powerful winds and long-lived storms."
    ],
    history: "The Cassini-Huygens mission spent years studying Saturn. The Huygens probe descended through Titan's atmosphere and reached its surface.",
    moonsText: "Titan and Enceladus are especially fascinating: one has hydrocarbon lakes, the other has water-rich plumes."
  },
  {
    id: "uranus", name: "Uranus", type: "ICE GIANT",
    color: 0x83d8dc, size: 0.67, distance: 19.191, period: 84.017,
    inclination: 0.77, rotation: "About 17 hours 14 minutes",
    diameter: "50,724 km", mass: "8.68 × 10²⁵ kg",
    gravity: "8.69 m/s²", temperature: "-195°C average",
    atmosphere: "Hydrogen, helium and methane",
    moons: "28 known", rings: "Dark narrow rings",
    intro: "An unusual ice giant that spins almost on its side.",
    description: "Uranus has an extreme axial tilt of about 98 degrees. This means its seasons are extraordinary, with each pole experiencing decades of sunlight followed by decades of darkness. Methane in its atmosphere absorbs red light, giving it a blue-green appearance.",
    fact: "Uranus takes about 84 Earth years to complete one orbit around the Sun.",
    extra: [
      "Uranus has a complex system of narrow, dark rings.",
      "Its magnetic field is tilted and offset from the planet's centre.",
      "The planet's interior contains hot, dense fluids rich in water, ammonia and methane.",
      "It was discovered in 1781 by William Herschel.",
      "Its extreme tilt may have resulted from an ancient giant impact.",
      "Uranus has very cold cloud tops."
    ],
    history: "Voyager 2 is the only spacecraft to have visited Uranus closely, flying past in 1986.",
    moonsText: "Its moons include Miranda, Ariel, Umbriel, Titania and Oberon."
  },
  {
    id: "neptune", name: "Neptune", type: "ICE GIANT",
    color: 0x416de2, size: 0.65, distance: 30.07, period: 164.8,
    inclination: 1.77, rotation: "About 16 hours",
    diameter: "49,244 km", mass: "1.02 × 10²⁶ kg",
    gravity: "11.15 m/s²", temperature: "-200°C average",
    atmosphere: "Hydrogen, helium and methane",
    moons: "16 known", rings: "Faint rings",
    intro: "A distant blue world with supersonic winds and a dynamic atmosphere.",
    description: "Neptune is the most distant recognised planet from the Sun. Despite receiving little sunlight, it has active weather and extremely fast winds. Its largest moon, Triton, travels in a retrograde orbit and may be a captured object from the Kuiper Belt.",
    fact: "Neptune's winds can exceed 2,000 km/h in some regions.",
    extra: [
      "Neptune was discovered through mathematical predictions.",
      "Triton orbits Neptune in the opposite direction to the planet's rotation.",
      "Triton has geyser-like activity.",
      "Neptune has a faint ring system.",
      "The planet emits more energy than it receives from sunlight.",
      "A year on Neptune lasts almost 165 Earth years."
    ],
    history: "Voyager 2 flew past Neptune in 1989, revealing its storms, rings and moons.",
    moonsText: "Triton is the largest moon and has a retrograde orbit, suggesting it may have been captured."
  }
];

export const missions = [
  { id: "visit", title: "First Contact", detail: "Select and inspect any planet.", check: s => s.selected !== "sun" },
  { id: "inner", title: "Inner Worlds", detail: "Discover Mercury, Venus, Earth and Mars.", check: s => ["mercury","venus","earth","mars"].every(x => s.discovered.includes(x)) },
  { id: "giants", title: "Meet the Giants", detail: "Discover Jupiter and Saturn.", check: s => ["jupiter","saturn"].every(x => s.discovered.includes(x)) },
  { id: "outer", title: "Into the Deep", detail: "Discover Uranus and Neptune.", check: s => ["uranus","neptune"].every(x => s.discovered.includes(x)) },
  { id: "gravity", title: "Gravity Architect", detail: "Change the gravity multiplier.", check: s => s.gravity !== 1 },
  { id: "mass", title: "Stellar Engineer", detail: "Change the Sun's mass.", check: s => s.mass !== 1 },
  { id: "star", title: "A Growing Star", detail: "Increase the Sun's radius.", check: s => s.radius > 1 },
  { id: "speed", title: "Time Traveller", detail: "Run the simulation above 5× speed.", check: s => s.speed > 5 }
];

export const cosmicFacts = [
  "If the Sun vanished, Earth would continue moving along its orbit for a little over eight minutes before the change in gravity could reach us.",
  "A neutron star can pack more mass than the Sun into a sphere roughly the size of a city.",
  "The observable universe is about 93 billion light-years across in comoving diameter.",
  "A light-year is a unit of distance: how far light travels in one year.",
  "The Milky Way contains hundreds of billions of stars.",
  "Black holes do not act like cosmic vacuum cleaners: from far away, gravity depends on mass and distance.",
  "The International Space Station travels around Earth roughly every 90 minutes.",
  "The Moon is slowly moving away from Earth by a few centimetres each year.",
  "The Sun's light takes about eight minutes to reach Earth.",
  "Some exoplanets orbit so close to their stars that their years last only a few Earth days."
];
