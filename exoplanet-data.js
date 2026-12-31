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
  },

  cancri: {
    id: "cancri",
    name: "55 Cancri",
    subtitle: "A five-planet system around a Sun-like star",
    distance: "About 41 light-years",
    star: {
      name: "55 Cancri A",
      mass: 0.91,
      radius: 0.94,
      color: 0xffd49a,
      size: 2.35,
      temperature: "About 5,200 K"
    },
    planets: [
      { id:"55cnc-e", name:"55 Cancri e", type:"CONFIRMED SUPER-EARTH", distance:0.0154, period:0.7365, size:0.28, color:0xb98c72, inclination:0, diameter:"About 1.9 Earth radii", mass:"About 8 Earth masses", gravity:"Estimated; composition uncertain", temperature:"Extremely hot; dayside may be molten", atmosphere:"Possible atmosphere; uncertain", moons:"Unknown", rings:"Unknown", rotation:"Unknown", intro:"A scorching super-Earth in an exceptionally tight orbit.", description:"55 Cancri e is a hot super-Earth orbiting extremely close to its star. Its dayside is intensely heated; observations have investigated its atmosphere and possible lava-rich surface conditions. It is not an Earth twin.", fact:"Its year lasts less than 18 hours.", history:"Detected by radial-velocity observations and later studied in transit and infrared observations.", moonsText:"No moon has been confirmed." },
      { id:"55cnc-b", name:"55 Cancri b", type:"CONFIRMED GAS GIANT", distance:0.115, period:14.65, size:0.48, color:0xd6b18c, inclination:0, diameter:"Gas giant; radius uncertain", mass:"About 0.8 Jupiter masses", gravity:"Unknown", temperature:"Hot; atmosphere not directly mapped", atmosphere:"Hydrogen-rich expected", moons:"Unknown", rings:"Unknown", rotation:"Unknown", intro:"A hot Jupiter-mass planet close to its star.", description:"55 Cancri b is a giant planet on a close orbit. Its measured minimum mass and orbital period are known far better than its atmospheric appearance.", fact:"It completes an orbit in about two weeks.", history:"One of the early exoplanets found around a Sun-like star.", moonsText:"No moon has been confirmed." },
      { id:"55cnc-c", name:"55 Cancri c", type:"CONFIRMED GAS GIANT", distance:0.24, period:44.3, size:0.44, color:0x9d9b91, inclination:0, diameter:"Unknown", mass:"About 0.17 Jupiter masses", gravity:"Unknown", temperature:"Unknown", atmosphere:"Unknown", moons:"Unknown", rings:"Unknown", rotation:"Unknown", intro:"A giant planet on a wider orbit than 55 Cancri b.", description:"The planet's orbit and minimum mass are constrained by radial-velocity measurements. Its radius, clouds and surface appearance are not known.", fact:"Its orbit takes roughly 44 Earth days.", history:"Detected through precision measurements of the star's motion.", moonsText:"No moon has been confirmed." },
      { id:"55cnc-f", name:"55 Cancri f", type:"CONFIRMED GAS GIANT", distance:0.78, period:260, size:0.43, color:0x8d9d9a, inclination:0, diameter:"Unknown", mass:"About 0.14 Jupiter masses", gravity:"Unknown", temperature:"Unknown", atmosphere:"Unknown", moons:"Unknown", rings:"Unknown", rotation:"Unknown", intro:"A giant planet in the outer part of the compact inner system.", description:"55 Cancri f is a confirmed planet with a period of roughly 260 days. Its physical appearance and atmospheric properties remain poorly constrained.", fact:"It takes most of an Earth year to orbit its star.", history:"Identified in the multi-planet radial-velocity system.", moonsText:"No moon has been confirmed." },
      { id:"55cnc-d", name:"55 Cancri d", type:"CONFIRMED GAS GIANT", distance:5.77, period:5207, size:0.52, color:0xb5a18b, inclination:0, diameter:"Unknown", mass:"About 3.8 Jupiter masses", gravity:"Unknown", temperature:"Cold compared with inner planets", atmosphere:"Unknown", moons:"Unknown", rings:"Unknown", rotation:"Unknown", intro:"A massive giant planet on a distant orbit.", description:"55 Cancri d is a massive planet far from its star compared with the other known planets in this system. Its orbital period is measured in many Earth years.", fact:"Its year lasts about 14 Earth years.", history:"Part of one of the best-known nearby multi-planet systems.", moonsText:"No moon has been confirmed." }
    ],
    note:"55 Cancri is a real multi-planet system. Orbital paths are shown with compressed display distances; planet sizes and surface colours are illustrative, not direct images."
  }
  ,
  kepler90: {
    id:"kepler90", name:"Kepler-90", subtitle:"An eight-planet system with a remarkably compact architecture", distance:"About 2,840 light-years",
    star:{name:"Kepler-90",mass:1.2,radius:1.2,color:0xffd29a,size:2.5,temperature:"About 6,100 K"},
    planets:[["b",0.074,7.0,1.3],["c",0.089,8.7,1.2],["i",0.107,14.4,1.3],["d",0.32,59.7,2.1],["e",0.42,91.9,1.9],["f",0.48,124.9,2.0],["g",0.71,210.6,2.5],["h",1.01,331.6,2.7]].map(([n,a,p,r])=>({id:"kepler90-"+n,name:"Kepler-90 "+n,type:"CONFIRMED EXOPLANET",distance:a,period:p,size:0.18+r*0.045,color:0x9b8f84,inclination:0,diameter:"Radius estimated from transit observations",mass:"Not precisely known",gravity:"Unknown",temperature:"Model-dependent",atmosphere:"Unknown",moons:"Unknown",rings:"Unknown",rotation:"Unknown",intro:"One of eight known planets orbiting Kepler-90.",description:"Kepler-90 is notable for having eight confirmed planets, the same number as the Solar System. The system was identified using NASA Kepler transit data. The orbital display is compressed and planet surfaces are artistic representations.",fact:"Kepler-90 was the first known exoplanet system found to contain eight planets.",history:"NASA announced the eighth planet in 2017 using machine-learning analysis of Kepler data.",moonsText:"No moons confirmed."}))
    ],
    note:"Eight confirmed planets. Distances and sizes are adapted for visualization; surfaces are not observed photographs."
  },
  hd10180: {
    id:"hd10180",name:"HD 10180",subtitle:"A rich planetary system around a Sun-like star",distance:"About 127 light-years",
    star:{name:"HD 10180",mass:1.06,radius:1.2,color:0xffd19a,size:2.4,temperature:"About 5,900 K"},
    planets:[["b",0.022,1.18],["c",0.064,5.76],["d",0.129,16.4],["e",0.270,49.7],["f",0.492,122.8],["g",1.42,604]].map(([n,a,p])=>({id:"hd10180-"+n,name:"HD 10180 "+n,type:"REPORTED PLANET",distance:a,period:p,size:0.22,color:0x8d9c9c,inclination:0,diameter:"Not directly imaged",mass:"Minimum mass measured by radial velocity",gravity:"Unknown",temperature:"Model-dependent",atmosphere:"Unknown",moons:"Unknown",rings:"Unknown",rotation:"Unknown",intro:"A reported planet in the HD 10180 system.",description:"HD 10180 is a nearby Sun-like star with a complex set of low-mass planets detected mainly through the radial-velocity method. The status of some additional signals has varied between studies; this simplified display shows six reported planets and does not imply every signal is equally secure.",fact:"The system is studied using tiny shifts in the star's spectrum caused by orbiting planets.",history:"Detected with high-precision HARPS radial-velocity observations.",moonsText:"No moons confirmed."}))
    ],
    note:"HD 10180 has a complex discovery history. This educational model shows six reported planets; planet status and parameters should be checked against current catalogues."
  },
  lhs1140: {
    id:"lhs1140",name:"LHS 1140",subtitle:"A nearby red dwarf system with a temperate-zone super-Earth",distance:"About 49 light-years",
    star:{name:"LHS 1140",mass:0.18,radius:0.21,color:0xff7255,size:1.9,temperature:"About 3,200 K"},
    planets:[
      {id:"lhs1140-b",name:"LHS 1140 b",type:"CONFIRMED SUPER-EARTH",distance:0.095,period:24.7,size:0.27,color:0x8c9c9a,inclination:0,diameter:"About 1.7 Earth radii",mass:"About 5.6 Earth masses",gravity:"Estimated",temperature:"Temperate-zone orbit; climate uncertain",atmosphere:"Under active study",moons:"Unknown",rings:"Unknown",rotation:"Unknown",intro:"A super-Earth in the temperate region around a red dwarf.",description:"LHS 1140 b is a nearby transiting super-Earth of major interest for atmospheric studies. Its orbit receives relatively modest stellar energy, but its actual climate depends on its atmosphere and other factors.",fact:"It is one of the nearby rocky worlds considered promising for atmospheric characterization.",history:"Discovered by transit and radial-velocity observations.",moonsText:"No moons confirmed."},
      {id:"lhs1140-c",name:"LHS 1140 c",type:"CONFIRMED EXOPLANET",distance:0.027,period:3.78,size:0.21,color:0xaaa08f,inclination:0,diameter:"About 1.3 Earth radii",mass:"A few Earth masses",gravity:"Estimated",temperature:"Hotter inner orbit",atmosphere:"Unknown",moons:"Unknown",rings:"Unknown",rotation:"Unknown",intro:"The inner known planet of the LHS 1140 system.",description:"LHS 1140 c completes a close orbit around its red dwarf host. Transit and radial-velocity observations constrain its properties, but its atmosphere and surface remain unknown.",fact:"Its year is under four Earth days.",history:"Identified through combined transit and radial-velocity studies.",moonsText:"No moons confirmed."}
    ],
    note:"A nearby red-dwarf planetary system. Planet surfaces are illustrative, not observed."
  }

};