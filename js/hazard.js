class CharcoalDraft {
  constructor(x, y, options = {}) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.radius = options.radius ?? 18;
    this.speed = options.speed ?? 150; // px/s
    this.direction = options.direction ?? 1; // 1 = right, -1 = left
    this.waveAmp = options.waveAmp ?? 12;
    this.waveFreq = options.waveFreq ?? 2.8;
    this.elapsed = options.phase ?? 0;
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.elapsed = 0;
  }

  update(dt, bounds) {
    this.elapsed += dt;
    this.x += this.speed * this.direction * dt;
    this.y = this.startY + Math.sin(this.elapsed * this.waveFreq) * this.waveAmp;

    // Wrap around room horizontally
    if (bounds) {
      if (this.direction > 0 && this.x - this.radius > bounds.maxX) {
        this.x = bounds.minX - this.radius;
      } else if (this.direction < 0 && this.x + this.radius < bounds.minX) {
        this.x = bounds.maxX + this.radius;
      }
    }
  }

  collidesWithPlayer(player) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const pr = Math.min(player.width, player.height) * 0.42;
    return Math.hypot(px - this.x, py - this.y) <= this.radius + pr;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Trailing soot & heat streak
    const trailGrad = ctx.createLinearGradient(0, 0, -this.direction * 54, 0);
    trailGrad.addColorStop(0, "rgba(234, 88, 12, 0.55)");
    trailGrad.addColorStop(0.5, "rgba(41, 37, 36, 0.45)");
    trailGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = trailGrad;
    ctx.beginPath();
    ctx.ellipse(-this.direction * 24, 0, 30, this.radius * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing ember aura
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, this.radius * 1.4);
    aura.addColorStop(0, "rgba(254, 215, 170, 0.9)");
    aura.addColorStop(0.5, "rgba(234, 88, 12, 0.55)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Dark charcoal core
    ctx.fillStyle = "#1c1917";
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}

// Moving charcoal draft hazard with turbulence and player collision.

// Hazards wrap horizontally across room bounds for continuous flow.
