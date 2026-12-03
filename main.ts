// news-image-20261204 — make.fun entry program.
//
// The entry is a front-page image for Friday 4 December 2026, rendered
// ahead of time and shipped in this repository as entry.png. All this
// program does is copy those exact bytes to the path the grader reads.
// It runs on Node 22 with the standard library only, touches no network,
// uses no randomness and no clock, so two runs always produce the same
// output file byte for byte. The image itself is a generated render of
// the day's three biggest stories, drawn before the program ever runs.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;

function bundledImagePath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "entry.png");
}

function destinationPath(): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return join(outDir, "entry.png");
}

function loadBundledImage(): Buffer {
  const bytes = readFileSync(bundledImagePath());
  if (bytes.length === 0) {
    throw new Error("entry.png is empty");
  }
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);
  }
  // JPEG files start with FF D8 FF; PNG files with 89 50 4E 47. The
  // competition accepts either, but the file must be a whole image.
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (!isJpeg && !isPng) {
    throw new Error("entry.png is neither a JPEG nor a PNG");
  }
  return bytes;
}

function main(): void {
  const bytes = loadBundledImage();
  const target = destinationPath();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes);
  const written = readFileSync(target);
  if (written.length !== bytes.length || !written.equals(bytes)) {
    throw new Error("written output differs from the bundled image");
  }
}

main();
