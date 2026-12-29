class MirrorSwitch {
  constructor(x, y, targetMirror, label = "") {
    this.x = x;
    this.y = y;
    this.targetMirror = targetMirror;
    this.label = label;
    this.active = false;
    this.pulseTimer = 0;
    this.leverProgress = 0; // 0 = left, 1 = right
    this.dashOffset = 0;
    this.interactionRadius = 46;
  }

  trigger() {
    this.active = !this.active;
    this.pulseTimer = 0.4;
    if (this.targetMirror) {
      this.targetMirror.rotate(1);
    }
  }

  reset() {
    this.active = false;
    this.pulseTimer = 0;
    this.leverProgress = 0;
    this.dashOffset = 0;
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
    const targetLever = this.active ? 1 : 0;
    const lerpSpeed = 10;
    this.leverProgress += (targetLever - this.leverProgress) * Math.min(1, dt * lerpSpeed);
    if (this.pulseTimer > 0 || this.active) {
      this.dashOffset -= dt * 36;
    }
  }

  draw(ctx, isHighlighted = false) {
    // Animated dashed conduit line connecting switch to its mirror
    if (this.targetMirror) {
      ctx.save();
      ctx.strokeStyle =
        this.pulseTimer > 0 || isHighlighted
          ? "rgba(245, 158, 11, 0.8)"
          : "rgba(180, 130, 75, 0.28)";
      ctx.lineWidth = this.pulseTimer > 0 ? 3 : 2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = this.dashOffset;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.targetMirror.x, this.targetMirror.y + 26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y);

    // Expanding pulse shockwave on trigger
    if (this.pulseTimer > 0) {
      const progress = 1 - this.pulseTimer / 0.4;
      const ringRadius = 18 + progress * 28;
      ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - progress) * 0.9})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Highlight ring when player is near
    if (isHighlighted) {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();

      // Floating [F] prompt
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("[F]", 0, -28);
      ctx.textAlign = "left";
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

    // Smoothly animated lever arm
    const leverTipX = -10 + this.leverProgress * 20;
    const leverTipY = -18 + Math.sin(this.leverProgress * Math.PI) * -3;
    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(leverTipX, leverTipY);
    ctx.stroke();

    // Lever knob
    ctx.fillStyle = this.active ? "#fbbf24" : "#9ca3af";
    ctx.beginPath();
    ctx.arc(leverTipX, leverTipY, 4, 0, Math.PI * 2);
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

// Interactive floor lever switch linked to a target heliostat mirror.
