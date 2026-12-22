// The look of the game: a night-green study printed in heavy ink, with bone paper,
// sick chartreuse and one arterial red. Every drawing file takes its colours and
// its pen strokes from here, so the room keeps one hand.

export const VIEW = { width: 1280, height: 800, hudBottom: 70, floorY: 520, roomBottom: 640 };

export const INK = {
  night: '#0a1110',
  wall: '#1c2a26',
  wallStripe: '#22332d',
  wainscot: '#16211e',
  bone: '#eadfc2',
  boneDim: '#a89f88',
  sick: '#c6d33e',
  blood: '#b3271f',
  brass: '#b48d3e',
  brassDark: '#6e5320',
  wood: '#4b3023',
  woodDark: '#2b1a14',
  steel: '#3d4d4a',
  steelDark: '#27322f',
  violet: '#6a3fd8',
  uvGlow: '#b79bff',
  moon: '#d4e6da',
};

export const FONT = {
  display: 'Georgia, "Times New Roman", serif',
  label: '"Trebuchet MS", Verdana, Arial, sans-serif',
  hand: '"Segoe Script", "Brush Script MT", Georgia, cursive',
};

export function roundedPath(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.lineTo(x + w - k, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + k);
  ctx.lineTo(x + w, y + h - k);
  ctx.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
  ctx.lineTo(x + k, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - k);
  ctx.lineTo(x, y + k);
  ctx.quadraticCurveTo(x, y, x + k, y);
  ctx.closePath();
}

// A filled box with a heavy ink outline, the basic stroke of the print.
export function inkBox(ctx, x, y, w, h, fill, line = 3, stroke = INK.night, radius = 0) {
  if (radius > 0) roundedPath(ctx, x, y, w, h, radius);
  else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
  ctx.fillStyle = fill;
  ctx.fill();
  if (line > 0) {
    ctx.lineWidth = line;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

// Diagonal hatching inside a box: the shading of a linocut, never a gradient.
export function hatchBox(ctx, x, y, w, h, gap, color, alpha = 0.5, width = 2) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let d = -h; d < w; d += gap) {
    ctx.moveTo(x + d, y + h);
    ctx.lineTo(x + d + h, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function inkCircle(ctx, x, y, r, fill, line = 3, stroke = INK.night) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (line > 0) {
    ctx.lineWidth = line;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function writeText(ctx, text, x, y, size, color, align = 'left', font = FONT.label, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function measureText(ctx, text, size, font = FONT.label, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  return ctx.measureText(text).width;
}

// Text broken into lines that fit a width; returns the y under the last line.
export function writeWrapped(ctx, text, x, y, maxWidth, lineHeight, size, color, font = FONT.label, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  const words = text.split(' ');
  let line = '';
  let cursorY = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      writeText(ctx, line, x, cursorY, size, color, 'left', font, weight);
      line = word;
      cursorY += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) {
    writeText(ctx, line, x, cursorY, size, color, 'left', font, weight);
    cursorY += lineHeight;
  }
  return cursorY;
}

// A small engraved brass tag, used to name each lock in the room itself.
export function brassTag(ctx, text, centerX, centerY, size = 17, open = false) {
  const width = measureText(ctx, text, size) + 22;
  const height = size + 14;
  inkBox(ctx, centerX - width / 2, centerY - height / 2, width, height, open ? INK.sick : INK.brass, 3, INK.night, 5);
  writeText(ctx, text, centerX, centerY + 1, size, INK.night, 'center');
  return width;
}

// A soft pool of light. Used sparingly: the moon, the violet lamp, the lantern.
export function softGlow(ctx, x, y, radius, color, alpha = 0.5) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function easeOut(t) {
  const k = Math.max(0, Math.min(1, t));
  return 1 - (1 - k) * (1 - k) * (1 - k);
}

export function approach(current, target, rate, dt) {
  const blend = 1 - Math.exp(-rate * dt);
  return current + (target - current) * blend;
}
