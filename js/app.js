document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const timerEl = document.getElementById("timer");
  const livesEl = document.getElementById("lives");
  const scoreEl = document.getElementById("score");

  const overlay = document.getElementById("state-overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySubtitle = document.getElementById("overlay-subtitle");
  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const btnRestart = document.getElementById("btn-restart");
  const btnMenu = document.getElementById("btn-menu");

  // Apply canvas size from config
  canvas.width = GAME_CONFIG.canvas.width;
  canvas.height = GAME_CONFIG.canvas.height;

  const stateManager = new StateManager(GAME_STATES.MENU);

  // Playable room bounds inside the bellows room
  const roomBounds = {
    minX: 32,
    maxX: canvas.width - 32,
    minY: Math.round(canvas.height * 0.52),
    maxY: canvas.height - 16,
  };

  const player = new Player(
    Math.round(canvas.width * 0.52),
    Math.round(canvas.height * 0.72),
    GAME_CONFIG.player.speed
  );
  player.attachControls();

  // Load active level (Level 1 has no charcoal hazards; Level 2 adds charcoal drafts)
  let currentLevelIndex = 0;
  let currentLevel = createLevel(currentLevelIndex, canvas.width, canvas.height);
  let { mirrors, switches, sunOrigin, sunDirection, hazards } = currentLevel;
  let targetReceiver = currentLevel.collector;
  const beamBounds = { minX: 28, maxX: canvas.width - 28, minY: 26, maxY: canvas.height };
  let lastBeamResult = { segments: [], hitMirrors: [], hitTarget: false };
  let invulnTimer = 0;

  // Ambient rising forge ember particles for visual polish
  const embers = Array.from({ length: 18 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1.5 + Math.random() * 2.2,
    vy: 18 + Math.random() * 28,
    drift: (Math.random() - 0.5) * 18,
    alpha: 0.25 + Math.random() * 0.55,
  }));

  function updateEmbers(dt) {
    for (const e of embers) {
      e.y -= e.vy * dt;
      e.x += e.drift * dt;
      if (e.y < 10) {
        e.y = canvas.height - 8;
        e.x = 60 + Math.random() * (canvas.width - 120);
      }
    }
  }

  function drawEmbers(ctx) {
    ctx.save();
    for (const e of embers) {
      ctx.fillStyle = `rgba(251, 191, 36, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function loadLevel(index) {
    currentLevelIndex = index;
    currentLevel = createLevel(currentLevelIndex, canvas.width, canvas.height);
    mirrors = currentLevel.mirrors;
    switches = currentLevel.switches;
    sunOrigin = currentLevel.sunOrigin;
    sunDirection = currentLevel.sunDirection;
    hazards = currentLevel.hazards;
    targetReceiver = currentLevel.collector;
    lastBeamResult = { segments: [], hitMirrors: [], hitTarget: false };
    invulnTimer = 0;
    gameData.timeLeft = currentLevel.timeLimit;
    player.reset();
    updateHUD();
  }

  function getNearestMirror() {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    return mirrors.find((m) => m.isNear(px, py)) || null;
  }

  function getNearestSwitch() {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    return switches.find((s) => s.isNear(px, py)) || null;
  }

  let lastTime = performance.now();

  // Game data initialized from config
  const gameData = {
    playerSpeed: GAME_CONFIG.player.speed,
    mirrorAngle: GAME_CONFIG.mirrors.defaultAngle,
    timeLeft: GAME_CONFIG.timer.initialSeconds,
    lives: GAME_CONFIG.lives.initial,
    score: 0,
  };

  function resetGameData() {
    gameData.playerSpeed = GAME_CONFIG.player.speed;
    gameData.mirrorAngle = GAME_CONFIG.mirrors.defaultAngle;
    gameData.timeLeft = GAME_CONFIG.timer.initialSeconds;
    gameData.lives = GAME_CONFIG.lives.initial;
    gameData.score = 0;
    player.reset();
    mirrors.forEach((m) => m.reset());
    switches.forEach((s) => s.reset());
    targetReceiver.reset();
    hazards.forEach((h) => h.reset());
    invulnTimer = 0;
    updateHUD();
  }

  function updateHUD() {
    scoreEl.textContent = Math.floor(gameData.score);
    const secs = Math.max(0, Math.ceil(gameData.timeLeft));
    timerEl.textContent = secs;
    timerEl.classList.toggle("warning", secs <= GAME_CONFIG.timer.warningThreshold);
    livesEl.textContent = gameData.lives;
  }

  function updateOverlay(currentState) {
    btnStart.hidden = true;
    btnResume.hidden = true;
    btnRestart.hidden = true;
    btnMenu.hidden = true;

    switch (currentState) {
      case GAME_STATES.MENU:
        overlay.hidden = false;
        overlayTitle.textContent = "Ember Heliostat";
        overlaySubtitle.textContent = "Press Start to begin.";
        btnStart.hidden = false;
        break;
      case GAME_STATES.PLAYING:
        overlay.hidden = true;
        break;
      case GAME_STATES.PAUSED:
        overlay.hidden = false;
        overlayTitle.textContent = "Paused";
        overlaySubtitle.textContent = "Press Resume or Esc to continue.";
        btnResume.hidden = false;
        btnRestart.hidden = false;
        btnMenu.hidden = false;
        break;
      case GAME_STATES.WIN:
        overlay.hidden = false;
        overlayTitle.textContent = "You Win!";
        overlaySubtitle.textContent = "All heliostats aligned.";
        btnRestart.hidden = false;
        btnMenu.hidden = false;
        break;
      case GAME_STATES.GAME_OVER:
        overlay.hidden = false;
        overlayTitle.textContent = "Game Over";
        overlaySubtitle.textContent = "Out of time or lives.";
        btnRestart.hidden = false;
        btnMenu.hidden = false;
        break;
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBellowsRoom(ctx, canvas.width, canvas.height);

    const nearbySwitch = getNearestSwitch();
    switches.forEach((sw) => sw.draw(ctx, sw === nearbySwitch));

    const nearbyMirror = getNearestMirror();
    mirrors.forEach((mirror) => mirror.draw(ctx, mirror === nearbyMirror));

    lastBeamResult = traceSunlightBeam(
      sunOrigin,
      sunDirection,
      mirrors,
      beamBounds,
      8,
      targetReceiver
    );
    targetReceiver.draw(ctx);
    drawSunlightBeam(ctx, lastBeamResult.segments);
    drawSunlightEmitter(ctx, sunOrigin);
    hazards.forEach((h) => h.draw(ctx));
    drawEmbers(ctx);

    if (invulnTimer <= 0 || Math.floor(invulnTimer * 10) % 2 === 0) {
      player.draw(ctx);
    }
    if (invulnTimer > 1.0) {
      ctx.fillStyle = "rgba(220, 38, 38, 0.25)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.fillStyle = "rgba(243, 244, 246, 0.85)";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText(
      `${currentLevel.name} | Move: WASD/Arrows | Rotate: Q/E | Switch: F/Space | Bounces: ${lastBeamResult.hitMirrors.length}`,
      42,
      46
    );
  }

  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    updateEmbers(dt);
    if (stateManager.is(GAME_STATES.PLAYING)) {
      gameData.timeLeft = Math.max(0, gameData.timeLeft - dt);
      if (gameData.timeLeft <= 0) {
        updateHUD();
        SoundFX.playGameOver();
        stateManager.transition(GAME_STATES.GAME_OVER);
      }

      player.update(dt, roomBounds);
      switches.forEach((sw) => sw.update(dt));
      targetReceiver.update(dt, lastBeamResult.hitTarget);

      if (lastBeamResult.hitTarget) {
        const bounceMultiplier = Math.max(1, lastBeamResult.hitMirrors.length);
        gameData.score += 100 * bounceMultiplier * dt;
        updateHUD();
      }

      if (invulnTimer > 0) {
        invulnTimer = Math.max(0, invulnTimer - dt);
      }

      hazards.forEach((h) => {
        h.update(dt, beamBounds);
        if (invulnTimer <= 0 && h.collidesWithPlayer(player)) {
          gameData.lives -= 1;
          invulnTimer = 1.25;
          SoundFX.playDamage();
          updateHUD();
          if (gameData.lives <= 0) {
            SoundFX.playGameOver();
            stateManager.transition(GAME_STATES.GAME_OVER);
          }
        }
      });

      if (targetReceiver.charge >= 1) {
        gameData.score += 500;
        SoundFX.playWin();
        updateHUD();
        if (currentLevelIndex + 1 < LEVELS.length) {
          loadLevel(currentLevelIndex + 1);
        } else {
          stateManager.transition(GAME_STATES.WIN);
        }
      }
    }

    render();
    requestAnimationFrame(gameLoop);
  }

  stateManager.onChange((next, prev) => {
    console.log(`State transition: ${prev} -> ${next}`);
    updateOverlay(next);
    render();
  });

  // Button transitions
  btnStart.addEventListener("click", () => {
    resetGameData();
    stateManager.transition(GAME_STATES.PLAYING);
  });

  btnResume.addEventListener("click", () => {
    stateManager.transition(GAME_STATES.PLAYING);
  });

  btnRestart.addEventListener("click", () => {
    resetGameData();
    stateManager.transition(GAME_STATES.PLAYING);
  });

  btnMenu.addEventListener("click", () => {
    resetGameData();
    stateManager.transition(GAME_STATES.MENU);
  });

  // Keyboard controls for pause/resume and mirror rotation
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "escape") {
      if (stateManager.is(GAME_STATES.PLAYING)) {
        stateManager.transition(GAME_STATES.PAUSED);
      } else if (stateManager.is(GAME_STATES.PAUSED)) {
        stateManager.transition(GAME_STATES.PLAYING);
      }
      return;
    }

    if (stateManager.is(GAME_STATES.PLAYING) && (key === "e" || key === "q")) {
      const target = getNearestMirror();
      if (target) {
        target.rotate(key === "e" ? 1 : -1);
        SoundFX.playRotate();
      }
      return;
    }

    if (stateManager.is(GAME_STATES.PLAYING) && (key === "f" || key === " " || key === "enter")) {
      const nearbySwitch = getNearestSwitch();
      if (nearbySwitch) {
        event.preventDefault();
        nearbySwitch.trigger();
        SoundFX.playSwitch();
      }
    }
  });

  // Click a switch or mirror to rotate its target by +45°
  canvas.addEventListener("click", (event) => {
    if (!stateManager.is(GAME_STATES.PLAYING)) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    const clickedSwitch = switches.find((s) => s.containsPoint(x, y));
    if (clickedSwitch) {
      clickedSwitch.trigger();
      SoundFX.playSwitch();
      return;
    }

    const clicked = mirrors.find((m) => m.containsPoint(x, y));
    if (clicked) {
      clicked.rotate(1);
      SoundFX.playRotate();
    }
  });

  updateHUD();
  updateOverlay(stateManager.getState());
  requestAnimationFrame(gameLoop);
});

// Main game loop tying together state, input, rendering, and scoring.
