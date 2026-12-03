import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

// Rasterizes the geometry in public/icon.svg at the standard PWA icon sizes.
const outputDirectory = resolve('public');
const polygon = [[157, 138], [355, 138], [355, 210], [240, 210], [240, 257], [339, 257], [339, 325], [240, 325], [240, 400], [157, 400]];

for (const size of [192, 512]) {
  await writeFile(resolve(outputDirectory, `icon-${size}.png`), renderPng(size));
}

function renderPng(size) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * (size * 4 + 1);
    rows[rowOffset] = 0;
    for (let x = 0; x < size; x += 1) {
      const sourceX = (x + 0.5) * 512 / size;
      const sourceY = (y + 0.5) * 512 / size;
      const isIcon = insideRoundedSquare(sourceX, sourceY, 512, 112);
      const isMark = insidePolygon(sourceX, sourceY, polygon);
      const color = isIcon && isMark ? [255, 255, 255, 255] : isIcon ? [75, 79, 216, 255] : [0, 0, 0, 0];
      const pixel = rowOffset + 1 + x * 4;
      rows.set(color, pixel);
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function insideRoundedSquare(x, y, size, radius) {
  const nearestX = Math.max(radius, Math.min(size - radius, x));
  const nearestY = Math.max(radius, Math.min(size - radius, y));
  return (x - nearestX) ** 2 + (y - nearestY) ** 2 <= radius ** 2;
}

function insidePolygon(x, y, points) {
  let inside = false;
  for (let current = 0, previous = points.length - 1; current < points.length; previous = current, current += 1) {
    const [x1, y1] = points[current];
    const [x2, y2] = points[previous];
    const crosses = (y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;
    if (crosses) inside = !inside;
  }
  return inside;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, checksum]);
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
