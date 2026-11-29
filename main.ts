// Entry for make.fun bounty news-image-20261128, "Sum up 28 November's world news
// in one image", by @arafichan (Node 22, standard library only): its image is the
// entry.png beside this file, and the program copies it to /output/entry.png.
// The image is a newspaper front page of Saturday 28 November 2026: 33 verified
// stories in 8 regions, led by the Coalition ending 12 years of Labor rule in
// Victoria's state election (Jess Wilson, 36, set to become the state's 51st
// premier, its first woman elected to the role) and by a magnitude 5.0 earthquake
// shaking Los Angeles. The gate takes a whole PNG or JPEG of at most 1 MiB and
// 1024 by 1024 pixels, and the judge sees exactly the bytes copied. The image
// itself is deterministic: it was drawn once from the 33 headlines and is copied
// byte-for-byte, so two runs of this program write identical entry.png files.
// After copying, the program checks the destination is the same size as the
// source and throws if it is not, so a truncated write fails loudly instead of
// passing silently.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output
// (the program creates the directory when it does not exist yet):
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

// The output directory is created when it does not exist yet, so the program
// also runs with a fresh MAKEFUN_OUTPUT_DIR as well as with the grader's /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const src = new URL('./entry.png', import.meta.url);
const dest = join(outDir, 'entry.png');
copyFileSync(src, dest);
// Verify the copy landed whole: a truncated write must fail loudly, not silently.
// Then compare sha256 digests, so even a same-size corruption (a swapped or
// bit-flipped copy) fails here instead of reaching the judge.
if (statSync(src).size !== statSync(dest).size) {
  throw new Error(`entry.png copy incomplete: ${statSync(dest).size} of ${statSync(src).size} bytes`);
}
const digest = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');
if (digest(src) !== digest(dest)) {
  throw new Error(`entry.png copy sha256 mismatch: ${digest(dest)} != ${digest(src)}`);
}
// Verify the copied file is really the 1024x1024 PNG the gate expects: check
// the PNG signature and the IHDR width/height, so a corrupt or swapped file
// fails here instead of reaching the judge.
const head = readFileSync(dest).subarray(0, 33);
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
if (!head.subarray(0, 8).equals(pngSignature) || head.toString('ascii', 12, 16) !== 'IHDR') {
  throw new Error('entry.png is not a PNG file');
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}
