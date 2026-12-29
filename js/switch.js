class MirrorSwitch {
  constructor(x, y, targetMirror, label = "") {
    this.x = x;
    this.y = y;
    this.targetMirror = targetMirror;
    this.label = label;
    this.active = false;
    this.pulseTimer = 0;
    this.interactionRadius = 46;
  }

  trigger() {
    this.active = !this.active;
    this.pulseTimer = 0.25;
    if (this.targetMirror) {
      this.targetMirror.rotate(1);
    }
  }

  reset() {
    this.active = false;
    this.pulseTimer = 0;
  }

  isNear(x, y) {
    return Math.hypot(x - this.x, y - this.y) <= this.interactionRadius;
  }

  containsPoint(x, y) {
    return Math.hypot(x - this.x, y - this.y) <= 24;
  }

  update(dt) {
    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }
  }

  draw(ctx, isHighlighted = false) {
    // Dashed conduit line connecting switch to its mirror
    if (this.targetMirror) {
      ctx.save();
      ctx.strokeStyle =
        this.pulseTimer > 0 || isHighlighted
          ? "rgba(245, 158, 11, 0.7)"
          : "rgba(180, 130, 75, 0.28)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.targetMirror.x, this.targetMirror.y + 26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y);

    // Highlight ring when player is near
    if (isHighlighted) {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Iron base plate
    ctx.fillStyle = "#272b33";
    ctx.strokeStyle = "#14171c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-18, -10, 36, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Glowing indicator stone
    const glowColor =
      this.pulseTimer > 0 ? "#fde047" : this.active ? "#f59e0b" : "#4b5563";
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    // Lever arm tilted left/right based on state
    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(this.active ? 10 : -10, -18);
    ctx.stroke();

    // Lever knob
    ctx.fillStyle = this.active ? "#fbbf24" : "#9ca3af";
    ctx.beginPath();
    ctx.arc(this.active ? 10 : -10, -18, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Optional label
    if (this.label) {
      ctx.fillStyle = isHighlighted ? "#fbbf24" : "rgba(243, 244, 246, 0.7)";
      ctx.font = "11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this.label, this.x, this.y + 24);
      ctx.textAlign = "left";
    }
  }
}
