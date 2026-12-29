class HeliostatMirror {
  constructor(x, y, initialAngle = GAME_CONFIG.mirrors.defaultAngle) {
    this.x = x;
    this.y = y;
    this.length = 64;
    this.thickness = 8;
    this.angle = ((initialAngle % 360) + 360) % 360;
    this.initialAngle = this.angle;
    this.interactionRadius = 68;
  }

  rotate(direction = 1) {
    const step = GAME_CONFIG.mirrors.angleStep || 45;
    this.angle = ((this.angle + direction * step) % 360 + 360) % 360;
  }

  reset() {
    this.angle = this.initialAngle;
  }

  isNear(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return Math.hypot(dx, dy) <= this.interactionRadius;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return Math.hypot(dx, dy) <= this.length * 0.6;
  }

  draw(ctx, isHighlighted = false) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Pedestal base
    ctx.fillStyle = "#2b2f36";
    ctx.beginPath();
    ctx.ellipse(0, 26, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-5, 0, 10, 26);

    // Highlight ring when player is near
    if (isHighlighted) {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.7)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Rotate mirror plate
    ctx.rotate((this.angle * Math.PI) / 180);

    // Bronze backing frame
    ctx.fillStyle = "#7c5329";
    ctx.strokeStyle = "#2b1c10";
    ctx.lineWidth = 2;
    ctx.fillRect(-this.length / 2, -this.thickness / 2, this.length, this.thickness);
    ctx.strokeRect(-this.length / 2, -this.thickness / 2, this.length, this.thickness);

    // Reflective glass face (top edge)
    const mirrorGrad = ctx.createLinearGradient(-this.length / 2, 0, this.length / 2, 0);
    mirrorGrad.addColorStop(0, "#7dd3fc");
    mirrorGrad.addColorStop(0.5, "#fef3c7");
    mirrorGrad.addColorStop(1, "#38bdf8");
    ctx.fillStyle = mirrorGrad;
    ctx.fillRect(-this.length / 2 + 2, -this.thickness / 2, this.length - 4, 4);

    ctx.restore();

    // Angle readout label
    ctx.fillStyle = isHighlighted ? "#fbbf24" : "rgba(243, 244, 246, 0.7)";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${this.angle}°`, this.x, this.y + 44);
    ctx.textAlign = "left";
  }
}

// Heliostat mirror entity supporting 45-degree rotation steps.
