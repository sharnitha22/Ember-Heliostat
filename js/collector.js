class LightCollector {
  constructor(x, y, options = {}) {
    this.originX = x;
    this.originY = y;
    this.x = x;
    this.y = y;
    this.radius = options.radius ?? 22;
    this.axis = options.axis ?? "y"; // "x" or "y"
    this.range = options.range ?? 80;
    this.speed = options.speed ?? 1.2; // radians per second
    this.phase = options.phase ?? 0;
    this.elapsed = this.phase;
    this.isLit = false;
    this.charge = 0; // 0 to 1
    this.chargeRate = options.chargeRate ?? 0.65;
  }

  reset() {
    this.elapsed = this.phase;
    this.x = this.originX;
    this.y = this.originY;
    this.isLit = false;
    this.charge = 0;
  }

  update(dt, isLit = false) {
    this.elapsed += dt * this.speed;
    const offset = Math.sin(this.elapsed) * this.range;
    if (this.axis === "x") {
      this.x = this.originX + offset;
      this.y = this.originY;
    } else {
      this.x = this.originX;
      this.y = this.originY + offset;
    }

    this.isLit = isLit;
    if (isLit) {
      this.charge = Math.min(1, this.charge + dt * this.chargeRate);
    } else {
      this.charge = Math.max(0, this.charge - dt * this.chargeRate * 0.35);
    }
  }

  draw(ctx) {
    // Draw movement rail track
    ctx.save();
    ctx.strokeStyle = "rgba(120, 113, 108, 0.5)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (this.axis === "x") {
      ctx.moveTo(this.originX - this.range, this.originY);
      ctx.lineTo(this.originX + this.range, this.originY);
    } else {
      ctx.moveTo(this.originX, this.originY - this.range);
      ctx.lineTo(this.originX, this.originY + this.range);
    }
    ctx.stroke();

    // Inner track groove
    ctx.strokeStyle = "rgba(24, 24, 27, 0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Draw collector body using existing receiver styling
    drawTargetReceiver(ctx, this, this.isLit);

    // Charge progress arc
    if (this.charge > 0) {
      ctx.save();
      ctx.strokeStyle = this.charge >= 1 ? "#fde047" : "#f59e0b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        this.x,
        this.y,
        this.radius + 7,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * this.charge
      );
      ctx.stroke();
      ctx.restore();
    }
  }
}

// Oscillating solar light collector with illumination charge arc.

// Charge fills while illuminated and slowly decays when unlit.
