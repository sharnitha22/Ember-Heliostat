class Player {
  constructor(x, y, speed = GAME_CONFIG.player.speed) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.width = 36;
    this.height = 58;
    this.speed = speed;
    this.facing = 1; // 1 = right, -1 = left
    this.keys = new Set();

    this.handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (
        ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)
      ) {
        e.preventDefault();
        this.keys.add(key);
      }
    };

    this.handleKeyUp = (e) => {
      this.keys.delete(e.key.toLowerCase());
    };

    this.handleBlur = () => {
      this.keys.clear();
    };
  }

  attachControls() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  detachControls() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
    this.keys.clear();
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.facing = 1;
    this.keys.clear();
  }

  update(dt, bounds) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += 1;
    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    if (dx !== 0) {
      this.facing = dx > 0 ? 1 : -1;
    }

    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;

    // Clamp to playable room bounds
    if (bounds) {
      this.x = Math.max(bounds.minX, Math.min(bounds.maxX - this.width, this.x));
      this.y = Math.max(bounds.minY, Math.min(bounds.maxY - this.height, this.y));
    }
  }

  draw(ctx) {
    const cx = this.x + this.width / 2;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(cx, this.y + this.height, this.width * 0.55, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots
    ctx.fillStyle = "#1a1412";
    ctx.fillRect(this.x + 6, this.y + this.height - 10, 10, 10);
    ctx.fillRect(this.x + this.width - 16, this.y + this.height - 10, 10, 10);

    // Body / tunic
    ctx.fillStyle = "#374151";
    ctx.fillRect(this.x + 4, this.y + 18, this.width - 8, 30);

    // Leather blacksmith apron
    ctx.fillStyle = "#7c4a2d";
    ctx.fillRect(this.x + 8, this.y + 22, this.width - 16, 26);

    // Ember belt buckle
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(cx - 4, this.y + 32, 8, 4);

    // Head
    ctx.fillStyle = "#e5b899";
    ctx.beginPath();
    ctx.arc(cx, this.y + 11, 10, 0, Math.PI * 2);
    ctx.fill();

    // Eyes showing facing direction
    ctx.fillStyle = "#111827";
    const eyeX = cx + this.facing * 4;
    ctx.beginPath();
    ctx.arc(eyeX, this.y + 10, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Player entity with WASD/Arrow movement and room boundary clamping.
