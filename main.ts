// make-fun-kitten-picture-01 — entrypoint (Node 22, standard library only).
//
// The entry is one AI-generated picture of a kitten: a tiny cream-and-ginger
// kitten tucked into a miniature wooden bed under a pale-yellow knitted
// blanket, hugging a small worn teddy bear, looking straight at the viewer
// with big sleepy amber eyes in warm lamplight. This program just copies
// that finished image to the grader's output folder, so both runs write
// the same bytes.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// then compare the two runs' sha256 sums.

import { createHash } from "node:crypto";
import { chmodSync, copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
chmodSync(target, 0o644);

// The copy must be exact: same byte count AND same content hash as the
// image in the repo. Size alone cannot catch a truncated or altered copy,
// so compare sha256 digests of both files.
const sha256 = (path: string) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const copied = statSync(target).size;
const original = statSync(source).size;
if (copied !== original) {
  throw new Error(`copy mismatch: ${target} is ${copied} bytes, entry.png is ${original}`);
}
const copiedHash = sha256(target);
const originalHash = sha256(source);
if (copiedHash !== originalHash) {
  throw new Error(`content mismatch: ${target} sha256 ${copiedHash}, entry.png sha256 ${originalHash}`);
}

console.log(`copied entry.png -> ${target} (${copied} bytes, sha256 ${copiedHash.slice(0, 16)}…)`);
