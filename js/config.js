const GAME_CONFIG = {
  canvas: {
    width: 960,
    height: 600,
  },
  player: {
    speed: 260, // pixels per second
  },
  mirrors: {
    defaultAngle: 45, // degrees
    minAngle: 0,
    maxAngle: 315,
    angleStep: 45, // degrees per rotation
    presetAngles: [0, 45, 90, 135, 180, 225, 270, 315],
  },
  timer: {
    initialSeconds: 120,
    warningThreshold: 20,
  },
  lives: {
    initial: 3,
    max: 5,
  },
};

// Game configuration: canvas size, player speed, mirror angles, timer, and lives.

// Edit values below to tune difficulty and room dimensions.
