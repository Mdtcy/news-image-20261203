import { copyFileSync, closeSync, fstatSync, mkdirSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';

const sourceImage = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
copyFileSync(sourceImage, join(outDir, 'entry.png'));

const fd = openSync(sourceImage, 'r');
try {
  const bytes = fstatSync(fd).size;
  const head = Buffer.alloc(Math.min(bytes, 64));
  readSync(fd, head, 0, head.length, 0);
  const isPng =
    head.length >= 24 &&
    head[0] === 0x89 &&
    head[1] === 0x50 &&
    head[2] === 0x4e &&
    head[3] === 0x47 &&
    head.subarray(12, 16).toString('ascii') === 'IHDR';
  const width = isPng ? head.readUInt32BE(16) : 0;
  const height = isPng ? head.readUInt32BE(20) : 0;
  if (bytes > 1048576 || !isPng || width < 1 || height < 1 || width > 1024 || height > 1024) {
    console.error(`Invalid entry.png: bytes=${bytes}, isPng=${isPng}, size=${width}x${height}`);
  }
} finally {
  closeSync(fd);
}
