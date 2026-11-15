/** Flowing light, rendered in normalized coordinates; no images, blur passes or WebGL. */
export function drawLivingBackdrop(
  ctx: CanvasRenderingContext2D, width: number, height: number,
  time: number, hue: number, pulse: number,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width, height);
  const colour = (h: number, light: number, alpha: number) => `hsla(${h}, 64%, ${light}%, ${alpha})`;

  // Large pools of colour breathe behind the ribbons, not over text or artwork.
  for (let i = 0; i < 2; i++) {
    const x = .73 + Math.sin(time * .19 + i * 3) * .16;
    const y = .35 + Math.cos(time * .23 + i * 2) * .22;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, .6);
    glow.addColorStop(0, colour(hue + i * 52, 48, .24 + pulse * .06));
    glow.addColorStop(1, colour(hue, 30, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1, 1);
  }

  // The contour itself changes, rather than translating a static wallpaper.
  const wave = (x: number, layer: number) => .22 + x * .45 + layer * .048 +
    Math.sin(x * 4.8 - time * .34 + layer * .38) * .14 +
    Math.sin(x * 8 + time * .21 + layer * .25) * .035;
  for (let layer = 0; layer < 4; layer++) {
    const gradient = ctx.createLinearGradient(0, 0, 1, .6);
    gradient.addColorStop(0, colour(hue, 60, 0));
    gradient.addColorStop(.3, colour(hue, 60, .025));
    gradient.addColorStop(.65, colour(hue + layer * 12, 64, .17));
    gradient.addColorStop(1, colour(hue + 55, 66, .07));
    ctx.beginPath();
    for (let step = 0; step <= 70; step++) {
      const x = -.1 + step / 70 * 1.2, y = wave(x, layer);
      if (!step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let step = 70; step >= 0; step--) {
      const x = -.1 + step / 70 * 1.2;
      ctx.lineTo(x, wave(x, layer) + .025 + .055 * Math.sin(x * 2.6 + time * .18 + layer) ** 2);
    }
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    const rim = ctx.createLinearGradient(0, 0, 1, 0);
    rim.addColorStop(0, colour(hue, 78, 0));
    rim.addColorStop(.35, colour(hue, 78, .04));
    rim.addColorStop(.74, colour(hue + 25, 80, .38 + pulse * .12));
    rim.addColorStop(1, colour(hue + 55, 75, .1));
    ctx.beginPath();
    for (let step = 0; step <= 70; step++) {
      const x = -.1 + step / 70 * 1.2;
      if (!step) ctx.moveTo(x, wave(x, layer)); else ctx.lineTo(x, wave(x, layer));
    }
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1 / height;
    ctx.stroke();
  }
  ctx.restore();

  // A small, deterministic field: no random flicker and no allocation of particles per frame.
  for (let i = 0; i < 26; i++) {
    const x = ((i * .618034 + time * (.002 + i % 3 * .0006)) % 1) * width;
    const y = ((i * .381966 - time * .004 + 100) % 1) * height;
    const alpha = (.2 + .18 * Math.sin(time * .7 + i)) * (.3 + .7 * x / width);
    ctx.beginPath();
    ctx.arc(x, y, (i % 4 === 0 ? 1.6 : .8), 0, Math.PI * 2);
    ctx.fillStyle = colour(hue + 20, 86, alpha);
    ctx.fill();
  }
}
