import { readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { encodeImage, IMAGE_BYTE_LIMIT, RASTER_IMAGE_PATTERN } from "../lib/image-budget.mjs";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const optimize = process.argv.includes("--write");
const entries = await readdir(root, { recursive: true, withFileTypes: true });
let checked = 0;
let changed = 0;
let bytesSaved = 0;
let largest = 0;
const failures = [];

for (const entry of entries) {
  if (!entry.isFile() || !(/\.(?:svg|ico|bmp|tiff?|heic|jxl)$/i.test(entry.name) || RASTER_IMAGE_PATTERN.test(entry.name))) continue;
  const path = join(entry.parentPath, entry.name);
  let size = (await stat(path)).size;
  checked++;

  if (size >= IMAGE_BYTE_LIMIT) {
    const jpeg = /\.jpe?g$/i.test(path);
    if (!optimize || !(jpeg || /\.webp$/i.test(path))) {
      failures.push(`${relative(root, path)} (${size.toLocaleString()} bytes)`);
      continue;
    }

    const temporary = `${path}.${process.pid}.tmp`;
    try {
      const output = await encodeImage(await readFile(path), {
        format: jpeg ? "jpeg" : "webp",
        width: 1920,
        quality: 80,
      });
      await writeFile(temporary, output, { flag: "wx" });
      await rename(temporary, path);
      changed++;
      bytesSaved += size - output.length;
      size = output.length;
    } catch (error) {
      failures.push(`${relative(root, path)}: ${error.message}`);
    } finally {
      await rm(temporary, { force: true });
    }
  }

  largest = Math.max(largest, size);
}

if (failures.length) {
  console.error(`Images exceeding ${IMAGE_BYTE_LIMIT.toLocaleString()} bytes or failing optimization:\n${failures.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`Checked ${checked} images. Largest: ${largest.toLocaleString()} bytes.`);
}

if (optimize) console.log(`Optimized ${changed} images, saving ${bytesSaved.toLocaleString()} bytes.`);
