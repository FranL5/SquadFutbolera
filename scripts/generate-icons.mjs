import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const outDir = path.join(process.cwd(), "public", "icons");
fs.mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function renderBadge(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const scale = maskable ? 0.72 : 0.86;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = (x - cx) / (size / 2);
      const ny = (y - cy) / (size / 2);

      // Background night stadium gradient
      const glowDist = Math.hypot(nx, ny + 0.55);
      const glow = Math.max(0, 1 - glowDist / 1.45);
      let r = Math.round(9 + glow * 16);
      let g = Math.round(13 + glow * 34);
      let b = Math.round(22 + glow * 26);
      let a = 255;

      // Shield shape in normalized coords
      const sx = nx / scale;
      const sy = ny / scale;
      const shieldTop = -0.78;
      const shieldMid = 0.08;
      const shieldBottom = 0.84;

      let insideShield = false;
      let shieldEdgeDist = 10;

      if (sy >= shieldTop && sy <= shieldBottom) {
        const halfW =
          sy <= shieldMid
            ? 0.68
            : 0.68 * Math.pow(Math.max(0, 1 - (sy - shieldMid) / (shieldBottom - shieldMid)), 0.72);
        const dx = halfW - Math.abs(sx);
        const dt = sy - shieldTop;
        const db = shieldBottom - sy;
        if (dx >= 0 && dt >= 0 && db >= 0) {
          insideShield = true;
          shieldEdgeDist = Math.min(dx, dt, db * 0.8);
        }
      }

      if (insideShield) {
        // Shield interior
        r = 15;
        g = 23;
        b = 42;

        // Border gradient green -> emerald -> gold
        if (shieldEdgeDist < 0.075) {
          const t = Math.min(1, Math.max(0, (sx + sy + 1.4) / 2.8));
          r = Math.round(34 + t * (245 - 34));
          g = Math.round(197 + t * (158 - 197));
          b = Math.round(94 + t * (11 - 94));
        } else {
          // Pitch ring and center crest
          const dCenter = Math.hypot(sx, sy + 0.04);
          if (Math.abs(dCenter - 0.34) < 0.048) {
            r = 34;
            g = 197;
            b = 94;
          } else if (dCenter < 0.16) {
            r = 34;
            g = 197;
            b = 94;
          } else if (dCenter < 0.21) {
            r = 16;
            g = 185;
            b = 129;
          } else if (Math.abs(sy - 0.48) < 0.045 && Math.abs(sx) < 0.22) {
            // Gold bar accent
            r = 245;
            g = 158;
            b = 11;
          }
        }
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = a;
    }
  }

  return encodePNG(size, size, rgba);
}

const files = [
  { name: "icon-192.png", size: 192, maskable: false },
  { name: "icon-512.png", size: 512, maskable: false },
  { name: "maskable-512.png", size: 512, maskable: true },
  { name: "apple-touch-icon.png", size: 180, maskable: false },
];

for (const file of files) {
  fs.writeFileSync(path.join(outDir, file.name), renderBadge(file.size, file.maskable));
  console.log(`Generated ${file.name} (${file.size}x${file.size})`);
}
