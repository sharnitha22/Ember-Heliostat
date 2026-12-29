# Ember-Heliostat

A 2D browser puzzle game set in a blacksmith's bellows room. Move your apprentice, flip brass switches, and rotate heliostat mirrors in 45° increments to route sunlight beams into moving solar collectors while dodging drifting charcoal hazards.

## Features

- **Atmospheric Blacksmith Bellows Room** — Custom Canvas 2D stone hearth, glowing embers, leather bellows, anvil, and rising forge sparks.
- **Interactive Heliostat Mirrors & Switches** — Rotate mirrors in 45° steps directly (`Q`/`E` or click) or via linked floor levers (`F`/`Space`/`Enter` or click) with animated brass conduits.
- **Real-Time Sunlight Routing** — Specular ray-traced reflections off mirrors with multi-bounce flares and a moving solar collector with a charge meter.
- **Two Levels**
  - **Level 1: First Spark** — 120s timer, 3 mirrors, 3 switches, no charcoal hazards.
  - **Level 2: Ember Drafts** — 90s timer, 4 mirrors, 4 switches, faster collector, and 3 moving charcoal draft hazards with collision damage and invulnerability frames.
- **HUD, Audio & State Management** — Live Score, Timer (with low-time warning), and Lives; validated Menu/Playing/Paused/Win/Game Over transitions; synthesized Web Audio sound effects.

## Controls

| Action | Input |
| :--- | :--- |
| Move player | `WASD` or Arrow Keys |
| Rotate nearest mirror (`-45°` / `+45°`) | `Q` / `E` (or Click mirror) |
| Trigger nearest switch | `F` / `Space` / `Enter` (or Click switch) |
| Pause / Resume | `Esc` |

## Project Structure

```text
.
├── index.html
├── css/
│   └── style.css
└── js/
    ├── config.js       # Canvas, player, mirror, timer, and lives config
    ├── state.js        # Game states and validated transitions
    ├── background.js   # Blacksmith bellows room renderer
    ├── player.js       # Player movement and controls
    ├── mirror.js       # Heliostat mirrors (45° rotation)
    ├── switch.js       # Interactive animated mirror switches
    ├── beam.js         # Directional sunlight ray-tracing and rendering
    ├── collector.js    # Moving light collector and charge arc
    ├── hazard.js       # Moving charcoal draft hazards and collision
    ├── levels.js       # Level 1 & Level 2 definitions
    ├── audio.js        # Web Audio API sound effects
    └── app.js          # Main game loop and system integration
```

## Run Locally

Open `index.html` directly in any modern browser, or serve it with a local static server:

```bash
npx serve .
```

## Deploy with GitHub Pages

1. Open your repository on GitHub: `https://github.com/sharnitha22/Ember-Heliostat`
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then click **Save**.
5. Your game will be live at `https://sharnitha22.github.io/Ember-Heliostat/`.
