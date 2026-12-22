// The things you read up close: the collector's open journal, the torn ledger page
// from the drawer, the moths through the loupe, and the plate on the door's latch.
// Each one names the next part of the room to look at, never the answer itself.

import { INK, FONT, inkBox, writeText, writeWrapped } from '../render/inkStyle.js';
import { CLOSE_UP_PANEL, drawCloseUpFrame } from '../ui/closeUpFrame.js';
import { drawMoth, drawMothsUnderLoupe, SPECIMENS } from './pinnedMoths.js';

function drawPaper(ctx, x, y, w, h, tilt = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(tilt);
  inkBox(ctx, -w / 2 + 6, -h / 2 + 8, w, h, INK.night, 0);
  inkBox(ctx, -w / 2, -h / 2, w, h, INK.bone, 4);
  ctx.strokeStyle = 'rgba(40,60,70,0.2)';
  ctx.lineWidth = 1;
  for (let ly = -h / 2 + 46; ly < h / 2 - 10; ly += 34) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 14, ly);
    ctx.lineTo(w / 2 - 14, ly);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawJournalCloseUp(ctx) {
  const p = CLOSE_UP_PANEL;
  drawCloseUpFrame(ctx, 'The collector’s journal', 'Open on the desk, at the last page he wrote.', INK.woodDark);
  drawPaper(ctx, p.x + 40, p.y + 104, 356, 396);
  drawPaper(ctx, p.x + 404, p.y + 104, 356, 396);
  let y = p.y + 140;
  y = writeWrapped(ctx, 'I pin them in the order I learned them:', p.x + 62, y, 316, 34, 23, INK.night, FONT.hand, 'bold');
  y = writeWrapped(ctx, 'smallest wings first.', p.x + 62, y, 316, 34, 25, INK.blood, FONT.hand, 'bold');
  y += 12;
  y = writeWrapped(ctx, 'The drawer does not want their names. It wants their eyes, the ones that watch me work.', p.x + 62, y, 316, 34, 23, INK.night, FONT.hand, 'bold');
  y += 10;
  writeWrapped(ctx, 'Three rings. Three moths.', p.x + 62, y, 316, 34, 23, INK.night, FONT.hand, 'bold');
  // the sketch on the facing page: a moth with its eye-spots circled in red
  drawMoth(ctx, p.x + 582, p.y + 232, 104, SPECIMENS[0]);
  ctx.strokeStyle = INK.blood;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.ellipse(p.x + 582, p.y + 226, 124, 86, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  writeWrapped(ctx, 'count the eyes', p.x + 500, p.y + 360, 240, 32, 26, INK.blood, FONT.hand, 'bold');
  writeWrapped(ctx, 'One more hatched tonight. I have not had the heart to pin her.', p.x + 426, p.y + 412, 316, 32, 21, INK.night, FONT.hand, 'bold');
}

export function drawLedgerPageCloseUp(ctx) {
  const p = CLOSE_UP_PANEL;
  drawCloseUpFrame(ctx, 'Torn ledger page', 'From the drawer. The ink has gone brown.', INK.woodDark);
  drawPaper(ctx, p.x + 170, p.y + 104, 460, 400, -0.025);
  let y = p.y + 150;
  y = writeWrapped(ctx, 'Night 4.', p.x + 200, y, 400, 36, 27, INK.blood, FONT.hand, 'bold');
  y = writeWrapped(ctx, 'She came in by the window and died on the lamp.', p.x + 200, y, 400, 36, 24, INK.night, FONT.hand, 'bold');
  y += 10;
  y = writeWrapped(ctx, 'I marked every wall she touched on the way, in the ink only her own light shows.', p.x + 200, y, 400, 36, 24, INK.night, FONT.hand, 'bold');
  y += 10;
  writeWrapped(ctx, 'The safe keeps her flight. Four touches, in the order she made them.', p.x + 200, y, 400, 36, 24, INK.night, FONT.hand, 'bold');
}

export function drawLoupeCloseUp(ctx) {
  drawCloseUpFrame(ctx, 'Through the loupe: the three pinned moths', 'Now the brass plates can be read. The eyes could always be counted.', INK.wainscot);
  drawMothsUnderLoupe(ctx, CLOSE_UP_PANEL);
}

export function drawLatchPlateCloseUp(ctx) {
  const p = CLOSE_UP_PANEL;
  drawCloseUpFrame(ctx, 'LOCK 3 · MOTH LATCH — the door', 'No handle. No keyhole. A glass eye under a crank lantern.', INK.woodDark);
  inkBox(ctx, p.x + 150, p.y + 150, 500, 300, INK.brass, 6, INK.night, 16);
  inkBox(ctx, p.x + 166, p.y + 166, 468, 268, INK.brass, 2, INK.brassDark, 10);
  writeText(ctx, 'IT OPENS WHEN', p.x + 400, p.y + 214, 34, INK.night, 'center', FONT.display);
  writeText(ctx, 'WINGS COVER THE EYE', p.x + 400, p.y + 262, 34, INK.night, 'center', FONT.display);
  writeText(ctx, 'She goes to the brightest light.', p.x + 400, p.y + 330, 25, INK.woodDark, 'center', FONT.display, 'italic bold');
  writeText(ctx, 'Leave her only one.', p.x + 400, p.y + 368, 25, INK.blood, 'center', FONT.display, 'italic bold');
  writeText(ctx, 'Three lights live in this room: lamp, moon, lantern.', p.x + 400, p.y + 482, 21, INK.bone, 'center');
}
