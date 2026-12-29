function getMirrorEndpoints(mirror) {
  const rad = (mirror.angle * Math.PI) / 180;
  const half = mirror.length / 2;
  const dx = Math.cos(rad) * half;
  const dy = Math.sin(rad) * half;
  return {
    x1: mirror.x - dx,
    y1: mirror.y - dy,
    x2: mirror.x + dx,
    y2: mirror.y + dy,
    nx: -Math.sin(rad),
    ny: Math.cos(rad),
  };
}

function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-6) return null;

  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t > 2 && u >= 0 && u <= 1) {
    return { t, x: ox + dx * t, y: oy + dy * t };
  }
  return null;
}

function intersectRayBounds(ox, oy, dx, dy, bounds) {
  let minT = Infinity;
  if (dx < -1e-6) minT = Math.min(minT, (bounds.minX - ox) / dx);
  if (dx > 1e-6) minT = Math.min(minT, (bounds.maxX - ox) / dx);
  if (dy < -1e-6) minT = Math.min(minT, (bounds.minY - oy) / dy);
  if (dy > 1e-6) minT = Math.min(minT, (bounds.maxY - oy) / dy);

  if (!Number.isFinite(minT) || minT < 0) return { x: ox, y: oy };
  return { x: ox + dx * minT, y: oy + dy * minT };
}

function distancePointToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  return Math.hypot(px - (x1 + vx * t), py - (y1 + vy * t));
}

function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;
  const t = t1 > 2 ? t1 : t2 > 2 ? t2 : -1;
  if (t <= 2) return null;
  return { t, x: ox + dx * t, y: oy + dy * t };
}

function traceSunlightBeam(origin, direction, mirrors, bounds, maxBounces = 8, target = null) {
  const segments = [];
  const hitMirrors = [];
  let hitTarget = false;
  let ox = origin.x;
  let oy = origin.y;
  const len = Math.hypot(direction.x, direction.y) || 1;
  let dx = direction.x / len;
  let dy = direction.y / len;

  for (let bounce = 0; bounce < maxBounces; bounce++) {
    let closest = null;
    let hitMirror = null;
    let hitNormal = null;

    for (const mirror of mirrors) {
      const m = getMirrorEndpoints(mirror);
      const hit = intersectRaySegment(ox, oy, dx, dy, m.x1, m.y1, m.x2, m.y2);
      if (hit && (!closest || hit.t < closest.t)) {
        closest = hit;
        hitMirror = mirror;
        hitNormal = { x: m.nx, y: m.ny };
      }
    }

    const targetHit = target
      ? intersectRayCircle(ox, oy, dx, dy, target.x, target.y, target.radius)
      : null;

    if (targetHit && (!closest || targetHit.t < closest.t)) {
      segments.push({
        x1: ox,
        y1: oy,
        x2: targetHit.x,
        y2: targetHit.y,
        hitMirror: false,
        hitTarget: true,
      });
      hitTarget = true;
      break;
    }

    if (closest && hitMirror) {
      segments.push({
        x1: ox,
        y1: oy,
        x2: closest.x,
        y2: closest.y,
        hitMirror: true,
        hitTarget: false,
      });
      hitMirrors.push(hitMirror);

      // Reflect direction across mirror normal
      let dot = dx * hitNormal.x + dy * hitNormal.y;
      let nx = hitNormal.x;
      let ny = hitNormal.y;
      if (dot > 0) {
        nx = -nx;
        ny = -ny;
        dot = -dot;
      }
      dx = dx - 2 * dot * nx;
      dy = dy - 2 * dot * ny;
      ox = closest.x;
      oy = closest.y;
    } else {
      const edge = intersectRayBounds(ox, oy, dx, dy, bounds);
      segments.push({
        x1: ox,
        y1: oy,
        x2: edge.x,
        y2: edge.y,
        hitMirror: false,
        hitTarget: false,
      });
      break;
    }
  }

  return { segments, hitMirrors, hitTarget };
}

function drawTargetReceiver(ctx, target, isLit = false) {
  ctx.save();
  ctx.translate(target.x, target.y);

  // Outer glow when hit by sunlight beam
  if (isLit) {
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, target.radius * 2.2);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    glow.addColorStop(0.5, "rgba(245, 158, 11, 0.55)");
    glow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, target.radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bronze receiver ring
  ctx.fillStyle = "#2b2f36";
  ctx.strokeStyle = isLit ? "#fbbf24" : "#92400e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, target.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner ember crystal core
  ctx.fillStyle = isLit ? "#fef08a" : "#78350f";
  ctx.beginPath();
  ctx.arc(0, 0, target.radius * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSunlightEmitter(ctx, origin) {
  ctx.save();
  const glow = ctx.createRadialGradient(origin.x, origin.y, 4, origin.x, origin.y, 34);
  glow.addColorStop(0, "rgba(255, 248, 196, 0.95)");
  glow.addColorStop(0.45, "rgba(251, 191, 36, 0.5)");
  glow.addColorStop(1, "rgba(251, 191, 36, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(origin.x, origin.y, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(origin.x, origin.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSunlightBeam(ctx, segments) {
  if (!segments || segments.length === 0) return;

  ctx.save();
  ctx.lineCap = "round";

  // Soft outer amber glow
  ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
  ctx.lineWidth = 14;
  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Mid golden beam
  ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Bright sunlight core
  ctx.strokeStyle = "rgba(255, 251, 235, 0.95)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Reflection flare at each mirror hit
  for (const seg of segments) {
    if (seg.hitMirror) {
      const spark = ctx.createRadialGradient(seg.x2, seg.y2, 2, seg.x2, seg.y2, 16);
      spark.addColorStop(0, "rgba(255, 255, 235, 0.95)");
      spark.addColorStop(0.5, "rgba(251, 191, 36, 0.45)");
      spark.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = spark;
      ctx.beginPath();
      ctx.arc(seg.x2, seg.y2, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

// Specular ray-tracing and rendering for directional sunlight beams.

// Reflection loop is capped by maxBounces to prevent infinite rays.
