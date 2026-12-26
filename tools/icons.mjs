// Custom minimalist settlement ledger / stacked bar icon for es-finiquito (#f5f3ec & #d9a441 on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx1, ry1, rx2, ry2, r) {
  if (x < rx1 || x > rx2 || y < ry1 || y > ry2) return false;
  const cx = x < rx1 + r ? rx1 + r : x > rx2 - r ? rx2 - r : x;
  const cy = y < ry1 + r ? ry1 + r : y > ry2 - r ? ry2 - r : y;
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.04;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Minimalist ledger frame + 4 proportional settlement bars (top 3 Finiquito lines + bottom gold Severance bar)
      const outer = inRoundedRect(u, v, n * 0.2, n * 0.16, n * 0.8, n * 0.84, n * 0.06);
      const inner = inRoundedRect(u, v, n * 0.2 + stroke, n * 0.16 + stroke, n * 0.8 - stroke, n * 0.84 - stroke, Math.max(1, n * 0.06 - stroke));
      const frame = outer && !inner;
      const bar1 = inRoundedRect(u, v, n * 0.30, n * 0.30, n * 0.70, n * 0.37, n * 0.02);
      const bar2 = inRoundedRect(u, v, n * 0.30, n * 0.43, n * 0.58, n * 0.50, n * 0.02);
      const bar3 = inRoundedRect(u, v, n * 0.30, n * 0.56, n * 0.50, n * 0.63, n * 0.02);
      const goldBar = inRoundedRect(u, v, n * 0.30, n * 0.67, n * 0.70, n * 0.75, n * 0.025);
      const color = goldBar ? 0xd9a441 : (frame || bar1 || bar2 || bar3) ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
