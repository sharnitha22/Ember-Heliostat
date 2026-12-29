function drawBellowsRoom(ctx, width, height) {
  const floorY = Math.round(height * 0.78);

  // Back wall base
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, "#1d1816");
  wallGrad.addColorStop(0.6, "#2c221d");
  wallGrad.addColorStop(1, "#3b2a20");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, floorY);

  // Stone brick pattern
  const brickW = 64;
  const brickH = 28;
  ctx.strokeStyle = "rgba(12, 9, 8, 0.45)";
  ctx.lineWidth = 2;
  for (let row = 0; row * brickH < floorY; row++) {
    const y = row * brickH;
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    for (let x = -offset; x < width; x += brickW) {
      ctx.fillStyle = (row + Math.floor(x / brickW)) % 3 === 0
        ? "rgba(255, 210, 170, 0.03)"
        : "rgba(0, 0, 0, 0.08)";
      ctx.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
      ctx.strokeRect(x, y, brickW, brickH);
    }
  }

  // Ambient forge glow across the room
  const forgeX = Math.round(width * 0.16);
  const forgeY = Math.round(floorY - 68);
  const glow = ctx.createRadialGradient(forgeX, forgeY, 18, forgeX, forgeY, width * 0.58);
  glow.addColorStop(0, "rgba(255, 145, 45, 0.48)");
  glow.addColorStop(0.35, "rgba(220, 88, 28, 0.2)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Flagstone floor
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
  floorGrad.addColorStop(0, "#3a2e28");
  floorGrad.addColorStop(1, "#1e1714");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, width, height - floorY);

  ctx.strokeStyle = "rgba(10, 8, 7, 0.55)";
  ctx.lineWidth = 2;
  const tileW = 80;
  for (let row = 0; row < 4; row++) {
    const y = floorY + row * 34;
    const offset = row % 2 === 0 ? 0 : tileW / 2;
    for (let x = -offset; x < width; x += tileW) {
      ctx.strokeRect(x, y, tileW, 34);
    }
  }

  // Warm floor reflection near the forge
  const floorGlow = ctx.createRadialGradient(forgeX + 30, floorY + 18, 10, forgeX + 30, floorY + 18, 240);
  floorGlow.addColorStop(0, "rgba(255, 128, 40, 0.28)");
  floorGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, floorY, width, height - floorY);

  // Wooden ceiling and side beams
  ctx.fillStyle = "#2b1c14";
  ctx.fillRect(0, 0, width, 26); // top beam
  ctx.fillRect(0, 0, 28, height); // left pillar
  ctx.fillRect(width - 28, 0, 28, height); // right pillar

  // Ceiling joists
  ctx.fillStyle = "#3a261b";
  for (let x = 140; x < width - 100; x += 220) {
    ctx.fillRect(x, 0, 20, 44);
  }

  // Chimney hood & stone forge hearth (left side)
  const hearthX = 48;
  const hearthW = 210;
  const hearthTop = floorY - 155;

  // Chimney flue
  ctx.fillStyle = "#2a2422";
  ctx.beginPath();
  ctx.moveTo(hearthX + 35, 26);
  ctx.lineTo(hearthX + hearthW - 35, 26);
  ctx.lineTo(hearthX + hearthW + 8, hearthTop);
  ctx.lineTo(hearthX - 8, hearthTop);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#161211";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Hearth base
  ctx.fillStyle = "#3c3330";
  ctx.fillRect(hearthX, hearthTop, hearthW, floorY - hearthTop);
  ctx.strokeRect(hearthX, hearthTop, hearthW, floorY - hearthTop);

  // Arched fire opening
  const openX = hearthX + 32;
  const openW = hearthW - 64;
  const openTop = hearthTop + 28;
  ctx.fillStyle = "#190c08";
  ctx.beginPath();
  ctx.moveTo(openX, floorY - 22);
  ctx.lineTo(openX, openTop + 42);
  ctx.arc(openX + openW / 2, openTop + 42, openW / 2, Math.PI, 0, false);
  ctx.lineTo(openX + openW, floorY - 22);
  ctx.closePath();
  ctx.fill();

  // Glowing ember bed inside hearth
  const emberGrad = ctx.createRadialGradient(
    openX + openW / 2,
    floorY - 32,
    8,
    openX + openW / 2,
    floorY - 32,
    openW * 0.58
  );
  emberGrad.addColorStop(0, "#fff0a6");
  emberGrad.addColorStop(0.35, "#ff9d2e");
  emberGrad.addColorStop(0.7, "#c93818");
  emberGrad.addColorStop(1, "rgba(25, 12, 8, 0)");
  ctx.fillStyle = emberGrad;
  ctx.fillRect(openX, openTop, openW, floorY - 22 - openTop);

  // Large blacksmith bellows connected to the forge
  const bNozzleX = hearthX + hearthW - 4;
  const bNozzleY = floorY - 68;
  const bBackX = bNozzleX + 185;
  const bTopY = bNozzleY - 58;
  const bBotY = bNozzleY + 52;

  // Bellows support frame
  ctx.fillStyle = "#332116";
  ctx.fillRect(bBackX - 24, bBotY - 12, 16, floorY - (bBotY - 12));
  ctx.fillRect(bNozzleX + 38, bNozzleY + 18, 14, floorY - (bNozzleY + 18));

  // Metal nozzle (tuyere)
  ctx.fillStyle = "#4b4e54";
  ctx.fillRect(bNozzleX - 18, bNozzleY - 10, 44, 20);
  ctx.strokeStyle = "#1f2124";
  ctx.lineWidth = 2;
  ctx.strokeRect(bNozzleX - 18, bNozzleY - 10, 44, 20);

  // Leather accordion body
  ctx.fillStyle = "#5c3b28";
  ctx.beginPath();
  ctx.moveTo(bNozzleX + 26, bNozzleY - 12);
  ctx.lineTo(bBackX, bTopY);
  ctx.lineTo(bBackX + 12, bNozzleY);
  ctx.lineTo(bBackX, bBotY);
  ctx.lineTo(bNozzleX + 26, bNozzleY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2b1910";
  ctx.stroke();

  // Accordion pleats
  ctx.strokeStyle = "rgba(35, 20, 12, 0.7)";
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const xTop = bNozzleX + 26 + (bBackX - (bNozzleX + 26)) * t;
    const yTop = bNozzleY - 12 + (bTopY - (bNozzleY - 12)) * t;
    const yBot = bNozzleY + 12 + (bBotY - (bNozzleY + 12)) * t;
    ctx.beginPath();
    ctx.moveTo(xTop, yTop);
    ctx.lineTo(xTop + 6, (yTop + yBot) / 2);
    ctx.lineTo(xTop, yBot);
    ctx.stroke();
  }

  // Wooden top & bottom paddles
  ctx.strokeStyle = "#7a4b2a";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bNozzleX + 26, bNozzleY - 12);
  ctx.lineTo(bBackX + 8, bTopY - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bNozzleX + 26, bNozzleY + 12);
  ctx.lineTo(bBackX + 8, bBotY + 2);
  ctx.stroke();

  // Pump handle & chain
  ctx.strokeStyle = "#26282b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bBackX + 2, bTopY - 6);
  ctx.lineTo(bBackX + 2, bTopY - 62);
  ctx.stroke();

  ctx.strokeStyle = "#6a3f22";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(bBackX - 55, bTopY - 76);
  ctx.lineTo(bBackX + 68, bTopY - 46);
  ctx.stroke();

  // Simple anvil silhouette on the right side for room balance
  const anvilX = Math.round(width * 0.78);
  const anvilY = floorY;
  ctx.fillStyle = "#27292e";
  // Base block
  ctx.fillStyle = "#3a2518";
  ctx.fillRect(anvilX - 42, anvilY - 42, 84, 42);
  // Anvil body
  ctx.fillStyle = "#2a2d33";
  ctx.fillRect(anvilX - 30, anvilY - 58, 60, 16);
  ctx.fillRect(anvilX - 18, anvilY - 78, 36, 20);
  // Anvil horn & top
  ctx.beginPath();
  ctx.moveTo(anvilX - 52, anvilY - 78);
  ctx.lineTo(anvilX + 46, anvilY - 78);
  ctx.lineTo(anvilX + 46, anvilY - 92);
  ctx.lineTo(anvilX - 28, anvilY - 92);
  ctx.lineTo(anvilX - 66, anvilY - 82);
  ctx.closePath();
  ctx.fill();
}

// Canvas 2D renderer for the blacksmith bellows room background.
