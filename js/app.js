document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const timerEl = document.getElementById("timer");
  const livesEl = document.getElementById("lives");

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

  const mirrors = [
    new HeliostatMirror(Math.round(canvas.width * 0.36), Math.round(canvas.height * 0.62), 45),
    new HeliostatMirror(Math.round(canvas.width * 0.64), Math.round(canvas.height * 0.62), 135),
    new HeliostatMirror(Math.round(canvas.width * 0.50), Math.round(canvas.height * 0.80), 0),
  ];

  const switches = [
    new MirrorSwitch(Math.round(canvas.width * 0.24), Math.round(canvas.height * 0.86), mirrors[0], "SW-1"),
    new MirrorSwitch(Math.round(canvas.width * 0.76), Math.round(canvas.height * 0.86), mirrors[1], "SW-2"),
    new MirrorSwitch(Math.round(canvas.width * 0.50), Math.round(canvas.height * 0.92), mirrors[2], "SW-3"),
  ];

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
  };

  function resetGameData() {
    gameData.playerSpeed = GAME_CONFIG.player.speed;
    gameData.mirrorAngle = GAME_CONFIG.mirrors.defaultAngle;
    gameData.timeLeft = GAME_CONFIG.timer.initialSeconds;
    gameData.lives = GAME_CONFIG.lives.initial;
    player.reset();
    mirrors.forEach((m) => m.reset());
    switches.forEach((s) => s.reset());
    updateHUD();
  }

  function updateHUD() {
    timerEl.textContent = gameData.timeLeft;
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

    player.draw(ctx);
    ctx.fillStyle = "rgba(243, 244, 246, 0.85)";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText(
      `Move: WASD/Arrows | Rotate: Q/E | Switch: F/Space or Click`,
      42,
      46
    );
  }

  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (stateManager.is(GAME_STATES.PLAYING)) {
      player.update(dt, roomBounds);
      switches.forEach((sw) => sw.update(dt));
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
      }
      return;
    }

    if (stateManager.is(GAME_STATES.PLAYING) && (key === "f" || key === " " || key === "enter")) {
      const nearbySwitch = getNearestSwitch();
      if (nearbySwitch) {
        event.preventDefault();
        nearbySwitch.trigger();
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
      return;
    }

    const clicked = mirrors.find((m) => m.containsPoint(x, y));
    if (clicked) {
      clicked.rotate(1);
    }
  });

  updateHUD();
  updateOverlay(stateManager.getState());
  requestAnimationFrame(gameLoop);
});
