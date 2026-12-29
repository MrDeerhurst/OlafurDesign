import * as THREE from "three";

export const DEFAULT_CAM_POS = new THREE.Vector3(0.0, 4.0, 20);
export const DEFAULT_TARGET = new THREE.Vector3(1.1, 3.0, 0.0);

export const MODE_TITLES = {
  none: "None Active",
  radiation: "Solar Radiation Storm",
  flare: "Solar Flare",
  cme: "Coronal Mass Ejections",
};

export const MODE_DOT_COLORS = {
  none: "#94a3b8",
  radiation: "#38bdf8",
  flare: "#f59e0b",
  cme: "#a855f7",
};

export const INTERACTION_LABELS = {
  none: {
    title: "Solar Emission Events",
    bullets: [
      "Select a mode button at the top to explore space weather events.",
      "Click and drag to orbit the scene or click the reset View to return to your original view position.",
    ],
  },
  radiation: {
    title: "Solar Radiation Storms",
    bullets: [
      "Surges of high-energy solar particles (primarily protons) accelerated into space.",
      "Can degrade satellite electronics and solar panels and disrupt polar HF radio propagation.",
      "Pose radiation hazards to astronauts and crews or passengers on high-altitude, high-latitude flights.",
      "Travel time from the Sun to Earth: 20 minutes to several hours.",
      "Duration of effect can range from hours to days.",
    ],
  },
  flare: {
    title: "Solar Flares",
    bullets: [
      "Giant bursts of electromagnetic radiation (including X-rays and light) and energetic particles from the Sun.",
      "Radiation travels at light speed, causing rapid HF radio blackouts and navigation signal degradation on Earth’s sunlit side.",
      "Travel time from the Sun to Earth: Less than 8 minutes.",
      "Duration of effect can range from minutes to hours.",
    ],
  },
  cme: {
    title: "Coronal Mass Ejections (CMEs)",
    bullets: [
      "Vast clouds of magnetized solar plasma expelled from the Sun’s corona at speeds over a million miles per hour.",
      "Disturb Earth’s magnetosphere to drive geomagnetic storms, aurora displays, power-grid stress, and orbital drag changes.",
      "Travel time from the Sun to Earth: 18 hours to 4 days with effects.",
      "Duration of effect can range from hours to a week.",
    ],
  },
};
export const SPACE_WEATHER_INTRO_STEP = {
  id: "step-0-intro",
  type: "content",
  isIntroStep: false,
  title: "Space weather",
  description:
    "Space weather refers to environmental conditions high above ordinary weather and common aviation flightpaths as earth's upper electrically charged atmosphere called the Ionosphere and outer magnetosphere and how both interact with the results of solar eruptions (solar flares, solar radiation storms and Coronal mass ejections )  in the form of external solar radiation and plasma emissions referred to as solar winds.",
  camPos: DEFAULT_CAM_POS.clone(),
  target: DEFAULT_TARGET.clone(),
  sections: [
    {
      id: "intro-interaction-triggers",
      title: "Explore Solar Emission Events",
      body: [
        "Click an item below to activate its corresponding particle effect and turn off the others:",
      ],
    },
  ],
};

export const HOVER_INFO = {
  sun: {
    title: "The Sun",
    bullets: [
      "Primary source of solar radiation, energetic particles, and coronal mass ejections.",
      "Click the Sun or its label to focus the camera on it.",
    ],
  },
  earth: {
    title: "Earth's Magnetosphere and Ionosphere",
    bullets: [
      "Protected in part by its surrounding magnetosphere, which deflects or channels incoming solar activity.",
      "Click Earth or its label to focus the camera on it.",
    ],
  },
};

export const MODE_TINT_CONFIG = {
  none: { enableSunSide: false, enablePoles: false },
  radiation: { enableSunSide: false, enablePoles: true },
  flare: { enableSunSide: true, enablePoles: false },
  cme: { enableSunSide: true, enablePoles: true },
};

export const ARTICULITE_CARDS = [
  {
    id: "card-1",
    category: "Space Weather",
    word: "Space Weather Phenomena",
    question:
      "A flight dispatcher reviewing a pre-departure briefing separates conventional meteorological hazards from space weather hazards. Which list contains ONLY space weather phenomena?",
    correctSlotCount: 1,
    incorrectSlotCount: 3,
    correctTexts: [
      "Solar flares, solar radiation storms, and coronal mass ejections (CMEs)",
    ],
    incorrectTexts: [
      "Coronal mass ejections (CMEs), clear-air turbulence, and solar wind",
      "Geomagnetic storms, jet stream wind shear, and solar radiation storms",
      "Solar flares, volcanic ash plumes, and ionospheric disturbances",
    ],
    explanation:
      "Solar flares, solar radiation storms, and coronal mass ejections (CMEs) are space weather phenomena, whereas clear-air turbulence, jet stream wind shear, and volcanic ash plumes are conventional aviation or atmospheric hazards.",
    camPos: new THREE.Vector3(0.4, 4.4, 15.0),
    target: new THREE.Vector3(1.1, 3.0, 0.0),
  },
  {
    id: "card-2",
    category: "Space Weather",
    word: "Solar Event Arrival Times",
    question:
      "An airline operations center monitors a major solar eruption on the Sun's Earth-facing disk. In what order and over what approximate timeframes can the resulting space weather impacts reach Earth?",
    correctSlotCount: 1,
    incorrectSlotCount: 3,
    correctTexts: [
      "Solar flares (Less than 8 minutes), solar radiation storms (20 minutes to hours), and geomagnetic storms (18 hours to 4 days)",
    ],
    incorrectTexts: [
      "Geomagnetic storms (less than 8 minutes), solar flares (20 minutes to hours), and solar radiation storms (18 hours to 4 days)",
      "Solar radiation storms (less than 8 minutes), geomagnetic storms (20 minutes to hours), and solar flares (18 hours to 4 days)",
      "Solar flares, solar radiation storms, and geomagnetic storms all arrive simultaneously in less than 8 minutes",
    ],
    explanation:
      "Electromagnetic radiation (X-rays/EUV) reaches Earth in about 8 minutes, energetic solar protons typically arrive in tens of minutes to hours, and CMEs or high-speed solar wind streams usually take 18 hours to 4 days to trigger geomagnetic storms.",
    camPos: new THREE.Vector3(1.4, 4.7, 12.2),
    target: new THREE.Vector3(1.8, 2.9, 0.0),
  },
];

export const SPACE_WEATHER_MODULE_ORDER = [
  "spaceWeather",
  "radioBlackouts",
  "solarRadiationStorms",
  "geomagneticStorm",
];

export const SPACE_WEATHER_MODULES = {
  spaceWeather: {
    key: "spaceWeather",
    code: "SW",
    title: "What is space weather?",

    freeMovement: true,
    description:
      "Space weather refers to environmental conditions high above ordinary weather and common aviation flightpaths as earth's upper electrically charged atmosphere called the Ionosphere and outer magnetosphere and how both interact with the results of solar eruptions (solar flares, solar radiation storms and Coronal mass ejections ) in the form of external solar radiation and plasma emissions referred to as solar winds.",
    isIntroModule: true,
    sections: [
      {
        id: "sw-event-none",
        title: "Space weather",
        mode: "none",
        body: [
          "Space weather refers to environmental conditions high above ordinary weather and common aviation flightpaths as earth's upper electrically charged atmosphere and outer magnnetosphere.",
          "These protective layers are called Ionosphere and Magnetosphere interact with the results of solar eruptions (solar flares, solar radiation storms and Coronal mass ejections )",
          "These impact earths protective layers in the form of external solar radiation and plasma emissions referred to as solar winds.",
        ],

        camPos: DEFAULT_CAM_POS.clone(),
        target: DEFAULT_TARGET.clone(),
      },
      {
        id: "sw-event-flare",
        title: "Solar Flares",
        mode: "flare",
        body: [
          "Giant bursts of electromagnetic radiation (including X-rays and light) and energetic particles from the Sun.",
          "Radiation travels at light speed, causing rapid HF radio blackouts and navigation signal degradation on Earth’s sunlit side.",
          "Travel time from the Sun to Earth: Less than 8 minutes.",
          "Duration of effect can range from minutes to hours.",
        ],
        eventTriggers: [
          {
            id: "sw-trigger-flare",
            mode: "flare",
            label: "Activate Solar Flare Particles",
            detail:
              "Displays light-speed radiative impact on the Sun-facing side.",
          },
        ],
        camPos: new THREE.Vector3(2.4, 8.6, 14.5),
        target: new THREE.Vector3(1.1, 3.0, 0.0),
      },
      {
        id: "sw-event-radiation",
        title: "Solar Radiation Storms",
        mode: "radiation",
        body: [
          "Surges of high-energy solar particles (primarily protons) accelerated into space.",
          "Can degrade satellite electronics and solar panels and disrupt polar HF radio propagation.",
          "Pose radiation hazards to astronauts and crews or passengers on high-altitude, high-latitude flights.",
          "Travel time from the Sun to Earth: 20 minutes to several hours.",
          "Duration of effect can range from hours to days.",
        ],
        eventTriggers: [
          {
            id: "sw-trigger-radiation",
            mode: "radiation",
            label: "Activate Solar Radiation Storm Particles",
            detail:
              "Displays energetic particles channeled toward polar regions.",
          },
        ],
        camPos: new THREE.Vector3(0.4, 4.6, 12.5),
        target: new THREE.Vector3(1.1, 3.0, 0.0),
      },
      {
        id: "sw-event-cme",
        title: "Coronal Mass Ejections (CMEs)",
        mode: "cme",
        body: [
          "Vast clouds of magnetized solar plasma expelled from the Sun’s corona at speeds over a million miles per hour.",
          "Disturb Earth’s magnetosphere to drive geomagnetic storms, aurora displays, power-grid stress, and orbital drag changes.",
          "Travel time from the Sun to Earth: 18 hours to 4 days with effects.",
          "Duration of effect can range from hours to a week.",
        ],
        eventTriggers: [
          {
            id: "sw-trigger-cme",
            mode: "cme",
            label: "Activate CME Particles",
            detail:
              "Displays magnetized plasma interacting with Earth's magnetosphere.",
          },
        ],
        camPos: new THREE.Vector3(0.4, 6.6, 16.5),
        target: new THREE.Vector3(1.1, 3.0, 0.0),
      },
    ],
    quizCards: [
      {
        blocker: false,
        id: "card-1",
        category: "Space Weather",
        word: "Question - Space Weather Phenomena",
        question: "Which list contains ONLY space weather phenomena?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "Solar flares, solar radiation storms, and coronal mass ejections (CMEs)",
        ],
        incorrectTexts: [
          "Coronal mass ejections (CMEs), clear-air turbulence, and solar wind",
          "Geomagnetic storms, jet stream wind shear, and solar radiation storms",
          "Solar flares, volcanic ash plumes, and ionospheric disturbances",
        ],
        explanation:
          "Solar flares, solar radiation storms, and coronal mass ejections (CMEs) are space weather phenomena, whereas clear-air turbulence, jet stream wind shear, and volcanic ash plumes are conventional aviation or atmospheric hazards.",
        camPos: DEFAULT_CAM_POS.clone(),
        target: DEFAULT_TARGET.clone(),
      },
      {
        id: "card-2",
        blocker: true,
        category: "Space Weather",
        word: "Question - Solar Event Arrival Times",
        question:
          "In what order and over what approximate timeframes can the resulting space weather impacts reach Earth?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "Solar flares (Less than 8 minutes), solar radiation storms (20 minutes to hours), and geomagnetic storms (18 hours to 4 days)",
        ],
        incorrectTexts: [
          "Geomagnetic storms (less than 8 minutes), solar flares (20 minutes to hours), and solar radiation storms (18 hours to 4 days)",
          "Solar radiation storms (less than 8 minutes), geomagnetic storms (20 minutes to hours), and solar flares (18 hours to 4 days)",
          "Solar flares, solar radiation storms, and geomagnetic storms all arrive simultaneously in less than 8 minutes",
        ],
        explanation:
          "Electromagnetic radiation (X-rays/EUV) reaches Earth in about 8 minutes, energetic solar protons typically arrive in tens of minutes to hours, and CMEs or high-speed solar wind streams usually take 18 hours to 4 days to trigger geomagnetic storms.",
        camPos: DEFAULT_CAM_POS.clone(),
        target: DEFAULT_TARGET.clone(),
      },
    ],
  },

  radioBlackouts: {
    key: "radioBlackouts",
    code: "R",
    title: "Radio Blackouts (R)",

    freeMovement: false,
    sections: [
      {
        id: "rb-overview",
        title: "Overview & NOAA R-Scale",
        body: [
          "Interruptions in avionic and space communications caused by changes in ionospheric density and structure that modify the transmission path or disrupt/block radio waves from refracting off or passing through atmospheric layers.",
          "NOAA Space Weather severity scale classifies radio blackouts as R, ranging from R1 (Minor) to R5 (Extreme).",
        ],
        camPos: new THREE.Vector3(0.4, 4.6, 12.5),
        target: new THREE.Vector3(1.1, 3.0, 0.0),
      },
      {
        id: "rb-triggers",
        title: "Solar Triggers",
        body: [
          "Select a trigger below to activate its corresponding space weather mode in the 3D scene:",
        ],
        eventTriggers: [
          {
            id: "rb-trigger-flare",
            mode: "flare",
            label: "Solar flares",
            detail:
              "Electromagnetic radiation, most commonly gamma and X-rays, that disrupts (ionizes) the ionosphere on the Sun-facing side of the planet.",
          },
          {
            id: "rb-trigger-radiation",
            mode: "radiation",
            label: "Solar Radiation Storms",
            detail:
              "Fast-moving electrons impact the ionosphere, creating a layer near the polar regions and disrupting (ionizing) the ionosphere most often near polar regions.",
          },
          {
            id: "rb-trigger-cme",
            mode: "cme",
            label: "Coronal mass ejections (CMEs)",
            detail:
              "Impacts and magnetic fields interact with Earth's ionosphere in the polar region, increasing electron density and causing radio blackout scale events.",
          },
        ],
        camPos: new THREE.Vector3(-0.6, 4.3, 8.2),
        target: new THREE.Vector3(0.7, 2.9, 0.0),
      },
      {
        id: "rb-hf",
        title: "Radio HF (3–30 MHz)",
        body: [
          "High Frequency (HF, 3–30 MHz) signals used for out-of-sight, long-distance communications depend on refracting between the ground and upper atmosphere.",
          "When the ionosphere becomes disrupted (ionised), HF radio waves can be degraded or completely absorbed.",
        ],
        camPos: new THREE.Vector3(2.4, 4.4, 7.6),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
      {
        id: "rb-satellites",
        title: "Satellites (UHF & SHF)",
        body: [
          "Ultra High Frequency (UHF, 300 MHz–3 GHz) and Super High Frequency (SHF, 3–30 GHz) signals propagating to and from satellites are affected by ionospheric disruptions (ionisation).",
          "Impacts aviation navigation and monitoring systems including GPS, GNSS, and ADS-B.",
        ],
        camPos: new THREE.Vector3(4.2, 4.8, 6.2),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
    ],
    quizCards: [
      {
        id: "card-3",
        blocker: false,
        category: "Radio Blackouts",
        word: "Question - R-Scale Mechanism",
        question:
          "During a sunlit transatlantic flight, an aircraft suddenly loses High-Frequency (HF) voice communication with oceanic control, while onboard avionics remain undamaged. Which statement best explains why a NOAA R-scale event causes this effect?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "Solar X-rays ionize the sunlit lower ionosphere, absorbing HF radio signals without damaging aircraft hardware",
        ],
        incorrectTexts: [
          "High-energy solar protons strike the aircraft fuselage, permanently disabling VHF and HF transceivers",
          "Coronal mass ejections compress Earth's magnetosphere, blocking satellite-to-aircraft line-of-sight signals worldwide",
          "Charged solar plasma creates static buildup on the airframe, causing short-term radar and transponder failure",
        ],
        explanation:
          "NOAA Radio Blackouts (R-scale) result from solar X-rays increasing ionization in the sunlit D-region of the ionosphere, which absorbs or attenuates HF radio signals without causing permanent hardware damage.",
        camPos: new THREE.Vector3(2.8, 4.5, 7.4),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
      {
        id: "card-4",
        blocker: false,
        category: "Radio Blackouts",
        word: "Question - HF Communications",
        question:
          "Which aviation communication system is MOST directly degraded during a moderate-to-strong NOAA Radio Blackout (R2–R3) because it relies on signals refracting off the ionosphere over long distances?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "High-Frequency (HF) long-range voice and data communications",
        ],
        incorrectTexts: [
          "Very-High-Frequency (VHF) line-of-sight tower communications",
          "Ground-based airport surface detection radar",
          "Aircraft onboard weather radar",
        ],
        explanation:
          "Long-range HF voice and data communications depend on ionospheric refraction (skywave propagation) over oceanic and remote routes, making them directly vulnerable to R-scale ionospheric absorption.",
        camPos: new THREE.Vector3(1.5, 4.8, 9.2),
        target: new THREE.Vector3(2.2, 2.8, 0.0),
      },
    ],
  },

  solarRadiationStorms: {
    key: "solarRadiationStorms",
    code: "S",
    title: "Solar Radiation Storms (S)",

    freeMovement: false,
    sections: [
      {
        id: "srs-overview",
        title: "Overview & NOAA S-Scale",
        body: [
          "Fast-moving particles, most importantly protons, penetrate the magnetosphere that shields Earth from lower-energy charged particles, then follow magnetic field lines into the atmosphere near the north and south poles.",
          "NOAA Space Weather severity scale classifies solar radiation storms as S, ranging from S1 (Minor) to S5 (Extreme).",
        ],
        camPos: new THREE.Vector3(3.5, 5.4, 6.8),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
      {
        id: "srs-triggers",
        title: "Event Triggers",
        body: [
          "Select a trigger below to activate its corresponding space weather mode in the 3D scene:",
        ],
        eventTriggers: [
          {
            id: "srs-trigger-flare",
            mode: "flare",
            label: "Solar magnetic eruptions / flares",
            detail:
              "Large-scale magnetic eruptions on the surface of the Sun accelerate charged particles impacting Earth's atmosphere to very high velocities.",
          },
          {
            id: "srs-trigger-radiation",
            mode: "radiation",
            label: "Energetic proton / radiation surge",
            detail:
              "High-speed protons and charged particles channel down polar field lines and ionize the upper atmosphere.",
          },
          {
            id: "srs-trigger-cme",
            mode: "cme",
            label: "Coronal mass ejections (CMEs) shocks",
            detail:
              "CME shocks produce a prolonged, gradual injection of solar radiation.",
          },
        ],
        camPos: new THREE.Vector3(0.5, 5.2, 10.2),
        target: new THREE.Vector3(1.2, 2.9, 0.0),
      },
      {
        id: "srs-atmosphere",
        title: "Changes in Atmosphere",
        body: [
          "Once inside the magnetosphere, fast-moving particles including protons are guided down magnetic field lines into the north and south polar regions.",
          "Collisions with atmospheric atoms and molecules ionize them and create free electrons, forming a polar ionospheric layer that causes radio blackouts or disruptions.",
        ],
        camPos: new THREE.Vector3(4.5, 6.2, 5.2),
        target: new THREE.Vector3(3.8, 2.9, 0.0),
      },
      {
        id: "srs-aviation",
        title: "Impact on Aviation Components",
        body: [
          "Energetic protons colliding with orbiting satellites or aircraft and their occupants can penetrate deeply, causing electronic circuit damage or radiation effects.",
          "During extreme Solar Radiation Storms, passengers and crew on high-flying aircraft at high latitudes can be exposed to abnormally high radiation levels.",
        ],
        camPos: new THREE.Vector3(3.9, 5.0, 6.0),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
    ],
    quizCards: [
      {
        blocker: false,
        id: "card-5",
        category: "Solar Radiation Storms",
        word: "Question - S-Scale Core Features",
        question:
          "A flight planner evaluating a high-altitude polar route between Europe and North America checks the NOAA Solar Radiation Storm (S-scale) forecast. Which factor defines an S-scale event?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "High-speed solar protons funneled toward Earth's polar regions, increasing radiation exposure and polar HF disruption",
        ],
        incorrectTexts: [
          "Intense solar X-rays striking the equator, causing global VHF radio blackouts at low altitudes",
          "Slow-moving solar wind plasma compressing Earth's nightside magnetosphere, inducing ground power surges",
          "High-energy gamma rays heating the lower troposphere, creating severe clear-air turbulence along jet routes",
        ],
        explanation:
          "NOAA Solar Radiation Storms (S-scale) are characterized by elevated fluxes of energetic protons (greater than 10 MeV) guided along geomagnetic field lines into polar and high-latitude regions, affecting radiation dose and polar HF communications.",
        camPos: new THREE.Vector3(4.3, 5.8, 5.4),
        target: new THREE.Vector3(3.8, 2.9, 0.0),
      },
      {
        blocker: false,
        id: "card-6",
        category: "Solar Radiation Storms",
        word: "Question - Polar & High-Altitude Impacts",
        question:
          'An airline safety officer reviews a draft training bullet that reads: "Solar radiation storms emit X-rays that destroy commercial aircraft electronics near the equator." Which revision makes this statement accurate for aviation operations?',
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "Solar radiation storms accelerate high-energy protons toward polar regions, elevating radiation doses and risking avionics upsets at high latitudes",
        ],
        incorrectTexts: [
          "Solar radiation storms release geomagnetic waves at the equator, permanently burning out aircraft weather radar",
          "Solar radiation storms reflect sunlight off the ionosphere, blinding pilots and disrupting VHF approach frequencies",
          "Solar radiation storms trap volcanic aerosols in the stratosphere, forcing aircraft to descend below 10,000 feet",
        ],
        explanation:
          "Solar radiation storms involve energetic protons concentrated toward polar and high-latitude regions rather than X-rays focused at the equator, and they can raise radiation exposure and cause single-event avionics upsets.",
        camPos: new THREE.Vector3(3.6, 5.1, 6.6),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
    ],
  },

  geomagneticStorm: {
    key: "geomagneticStorm",
    code: "G",
    title: "Geomagnetic Storm (G)",

    freeMovement: false,
    sections: [
      {
        id: "gs-overview",
        title: "Overview & NOAA G-Scale",
        body: [
          "A major disturbance of Earth's magnetosphere resulting from an impactful exchange of energy from the solar wind into the space environment surrounding Earth.",
          "NOAA Space Weather severity scale classifies geomagnetic storms as G, ranging from G1 (Minor) to G5 (Extreme).",
        ],
        camPos: new THREE.Vector3(1.8, 4.9, 11.4),
        target: new THREE.Vector3(2.2, 2.9, 0.0),
      },
      {
        id: "gs-triggers",
        title: "Event Triggers",
        body: [
          "Select a trigger below to activate its corresponding space weather mode in the 3D scene:",
        ],
        eventTriggers: [
          {
            id: "gs-trigger-cme",
            mode: "cme",
            label: "CMEs (1–3 days)",
            detail:
              "Massive bursts of magnetized plasma (billions of tons) erupted from the Sun's corona; directed at Earth, they arrive in 1–3 days and drive the most intense storms.",
          },
          {
            id: "gs-trigger-radiation",
            mode: "radiation",
            label: "High-speed solar wind streams",
            detail:
              "Fast plasma flowing from coronal holes (dark regions with open magnetic field lines) collides with slower wind ahead, forming co-rotating interaction regions that cause weaker, longer-lasting storms.",
          },
          {
            id: "gs-trigger-flare",
            mode: "flare",
            label: "Associated solar flare activity",
            detail:
              "Eruptive solar regions often accompany geomagnetic storm sequences with rapid radiative bursts on the sunlit hemisphere.",
          },
        ],
        camPos: new THREE.Vector3(0.2, 4.7, 9.6),
        target: new THREE.Vector3(1.5, 2.9, 0.0),
      },
      {
        id: "gs-atmosphere",
        title: "Changes in Atmosphere",
        body: [
          "Geomagnetic storms drive intense magnetospheric currents, radiation belt changes, and ionospheric/thermospheric heating.",
          "Field-aligned currents link the magnetosphere to auroral currents (auroral electrojets), producing magnetic disturbances measured together by the planetary Kp index.",
        ],
        camPos: new THREE.Vector3(4.0, 5.5, 6.4),
        target: new THREE.Vector3(3.8, 2.9, 0.0),
      },
      {
        id: "gs-aviation",
        title: "GM Aviation Component Impact",
        body: [
          "In addition to R and S disturbances, a ring of westward current forms in space around Earth, producing magnetic disturbances on the ground.",
        ],
        camPos: new THREE.Vector3(3.4, 4.5, 7.2),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
    ],
    quizCards: [
      {
        blocker: false,
        id: "card-7",
        category: "G Storms",
        word: "Question - G-Scale Operational Effects",
        question:
          "How do Geomagnetic Storms (G-scale) differ operationally from Radio Blackouts (R-scale) and Solar Radiation Storms (S-scale) for commercial aviation?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "They are driven by CMEs or solar wind disturbing Earth's magnetosphere 1–4 days after an eruption, degrading GNSS/GPS navigation accuracy and high-latitude operations",
        ],
        incorrectTexts: [
          "They travel at the speed of light from solar flares, causing immediate 15-minute HF blackouts exclusively on the sunlit side of Earth",
          "They consist purely of high-energy solar protons that arrive within 20 minutes and require immediate oxygen-mask deployment in the cabin",
          "They occur only during tropical hurricane seasons, interfering with airport ground radar and local VHF tower frequencies",
        ],
        explanation:
          "NOAA Geomagnetic Storms (G-scale) occur when CMEs or high-speed solar wind streams disturb Earth's magnetosphere (typically 1–4 days after solar onset), impacting GNSS/GPS navigation reliability and high-latitude flight operations.",
        camPos: new THREE.Vector3(3.5, 4.8, 7.0),
        target: new THREE.Vector3(3.8, 2.8, 0.0),
      },
      {
        blocker: false,
        id: "card-8",
        category: "G Storms",
        word: "Question - Sequential R, S, and G Events",
        question:
          "An ATC supervisor notices that a G3 (Strong) Geomagnetic Storm alert has been issued two days after a major R3 Radio Blackout and S2 Solar Radiation Storm. Why do these three NOAA scale events often occur in sequence rather than at the exact same moment?",
        correctSlotCount: 1,
        incorrectSlotCount: 3,
        correctTexts: [
          "A single solar eruption can release X-rays, energetic protons, and a CME simultaneously, but each travels to Earth at a different speed",
        ],
        incorrectTexts: [
          "Geomagnetic storms in Earth's upper atmosphere trigger new X-ray flares back on the Sun 48 hours later",
          "Earth's magnetic field delays X-rays for several days while allowing slow-moving CMEs to arrive within minutes",
          "NOAA space weather scales require an R-event and S-event to finish before a G-event can be officially classified",
        ],
        explanation:
          "A single major solar eruption can produce X-rays, energetic protons, and a CME together, but because they travel at different speeds, their effects arrive at Earth in staggered stages.",
        camPos: new THREE.Vector3(1.0, 5.0, 10.6),
        target: new THREE.Vector3(1.6, 2.8, 0.0),
      },
    ],
  },
};
