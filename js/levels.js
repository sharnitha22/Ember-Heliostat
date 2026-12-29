const LEVELS = [
  {
    id: 1,
    name: "Level 1: First Spark",
    timeLimit: 120,
    sunOrigin: { x: 0.36, y: 32 },
    sunDirection: { x: 0, y: 1 },
    mirrors: [
      { x: 0.36, y: 0.62, angle: 45 },
      { x: 0.64, y: 0.62, angle: 135 },
      { x: 0.50, y: 0.80, angle: 0 },
    ],
    switches: [
      { x: 0.24, y: 0.86, mirrorIndex: 0, label: "SW-1" },
      { x: 0.76, y: 0.86, mirrorIndex: 1, label: "SW-2" },
      { x: 0.50, y: 0.92, mirrorIndex: 2, label: "SW-3" },
    ],
    collector: {
      x: 0.82,
      y: 0.62,
      axis: "y",
      range: 85,
      speed: 1.0,
      radius: 22,
    },
    hazards: [], // Level 1 has no charcoal hazards
  },
  {
    id: 2,
    name: "Level 2: Ember Drafts",
    timeLimit: 90,
    sunOrigin: { x: 0.30, y: 32 },
    sunDirection: { x: 0, y: 1 },
    mirrors: [
      { x: 0.30, y: 0.60, angle: 45 },
      { x: 0.52, y: 0.60, angle: 90 },
      { x: 0.52, y: 0.80, angle: 135 },
      { x: 0.72, y: 0.70, angle: 0 },
    ],
    switches: [
      { x: 0.20, y: 0.86, mirrorIndex: 0, label: "SW-1" },
      { x: 0.42, y: 0.88, mirrorIndex: 1, label: "SW-2" },
      { x: 0.62, y: 0.90, mirrorIndex: 2, label: "SW-3" },
      { x: 0.80, y: 0.86, mirrorIndex: 3, label: "SW-4" },
    ],
    collector: {
      x: 0.86,
      y: 0.64,
      axis: "y",
      range: 105,
      speed: 1.6,
      radius: 20,
    },
    hazards: [
      { x: 0.15, y: 0.64, speed: 150, direction: 1, radius: 17, waveAmp: 10 },
      { x: 0.85, y: 0.76, speed: 175, direction: -1, radius: 16, waveAmp: 12 },
      { x: 0.45, y: 0.86, speed: 135, direction: 1, radius: 18, waveAmp: 8 },
    ],
  },
];

function createLevel(levelIndex, width, height) {
  const def = LEVELS[levelIndex] || LEVELS[0];
  const mirrors = def.mirrors.map(
    (m) => new HeliostatMirror(Math.round(width * m.x), Math.round(height * m.y), m.angle)
  );
  const switches = def.switches.map(
    (s) =>
      new MirrorSwitch(
        Math.round(width * s.x),
        Math.round(height * s.y),
        mirrors[s.mirrorIndex],
        s.label
      )
  );
  const collector = new LightCollector(
    Math.round(width * def.collector.x),
    Math.round(height * def.collector.y),
    def.collector
  );
  const hazards = def.hazards.map(
    (h) =>
      new CharcoalDraft(Math.round(width * h.x), Math.round(height * h.y), h)
  );

  return {
    id: def.id,
    name: def.name,
    timeLimit: def.timeLimit,
    sunOrigin: { x: Math.round(width * def.sunOrigin.x), y: def.sunOrigin.y },
    sunDirection: { ...def.sunDirection },
    mirrors,
    switches,
    collector,
    hazards,
  };
}

// Level definitions and factory for Level 1 and Level 2.
