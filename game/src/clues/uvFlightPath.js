// The second clue: the collector marked, in ink only violet light shows, every wall
// the moth touched on her way from the window to the lamp. Lit by the violet bulb,
// the marks are four digits on a dotted flight path; read from the window to the
// lamp they are the keypad code.

import { INK, FONT, softGlow, writeText } from '../render/inkStyle.js';

export const FLIGHT_START = { x: 206, y: 214 };
export const FLIGHT_END = { x: 826, y: 304 };

// In flight order: window first, lamp last.
export const WALL_MARKS = [
  { digit: 7, x: 232, y: 132 },
  { digit: 1, x: 404, y: 140 },
  { digit: 9, x: 488, y: 318 },
  { digit: 3, x: 726, y: 326 },
];

export function keypadCodeFromFlightPath() {
  return WALL_MARKS.map((mark) => String(mark.digit)).join('');
}

export function isFlightPathLit(state) {
  return state.room.bulbInLamp && state.room.lampOn;
}

function flightPoints() {
  return [FLIGHT_START, ...WALL_MARKS, FLIGHT_END];
}

export function drawUvFlightPath(ctx, state) {
  if (!isFlightPathLit(state)) return;
  const points = flightPoints();
  const pulse = 0.82 + 0.18 * Math.sin(state.clock * 3);
  ctx.save();
  ctx.shadowColor = INK.sick;
  ctx.shadowBlur = 16;
  ctx.fillStyle = INK.sick;
  ctx.globalAlpha = pulse;
  // dotted path, with small wing-beat chevrons that point the way she flew
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.floor(length / 20);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    for (let k = 2; k < steps - 1; k += 1) {
      const x = a.x + ((b.x - a.x) * k) / steps;
      const y = a.y + ((b.y - a.y) * k) / steps - Math.sin((k / steps) * Math.PI) * 10;
      if (k % 4 === 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(-5, -6);
        ctx.lineTo(-1, 0);
        ctx.lineTo(-5, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  for (const mark of WALL_MARKS) {
    softGlow(ctx, mark.x, mark.y, 46, INK.sick, 0.3 * pulse);
    ctx.save();
    ctx.shadowColor = INK.sick;
    ctx.shadowBlur = 22;
    ctx.strokeStyle = INK.night;
    ctx.lineWidth = 6;
    ctx.font = `bold 50px ${FONT.hand}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(String(mark.digit), mark.x, mark.y);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = INK.sick;
    ctx.shadowBlur = 22;
    writeText(ctx, String(mark.digit), mark.x, mark.y, 50, INK.sick, 'center', FONT.hand);
    ctx.restore();
  }
}
