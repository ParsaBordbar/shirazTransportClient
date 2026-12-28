#!/usr/bin/env node
// Downloads the non-committed TinyASR voice assets (model pack + VAD) into
// public/vendor/tinyasr/ and verifies each file's sha256 against the pins in
// public/vendor/tinyasr/README.md. Run before `vite build` on a machine or
// deploy server that doesn't have them yet — deploy/deploy-client.sh calls it.
//
// Usage: node scripts/fetch-tinyasr-assets.mjs [--force]
//   --force  re-download even if a file with the right hash is already present
import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { access, mkdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "public", "vendor", "tinyasr");

const ASSETS = [
  {
    file: "en-fa.tzf.gz",
    sha256: "026ec5da9f9eede7619f2c18e1fe2766a389dd6368f998572d2edc7cb9e36411",
    url: "https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/en-fa.tzf.gz",
    size: 30_111_631,
  },
  {
    file: "silero_vad.onnx.gz",
    sha256: "4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13",
    url: "https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/silero_vad.onnx.gz",
    size: 1_936_861,
  },
];

const force = process.argv.includes("--force");

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );

async function sha256(path) {
  const { createReadStream } = await import("node:fs");
  const h = createHash("sha256");
  await pipeline(createReadStream(path), h);
  return h.digest("hex");
}

async function download(asset) {
  const dest = join(DIR, asset.file);
  if (!force && (await exists(dest)) && (await sha256(dest)) === asset.sha256) {
    console.log(`✓ ${asset.file} already present and verified`);
    return;
  }
  console.log(`↓ ${asset.file} (${(asset.size / 1e6).toFixed(1)} MB)`);
  const tmp = `${dest}.part`;
  const res = await fetch(asset.url, { redirect: "follow" });
  if (!res.ok || !res.body) {
    throw new Error(`${asset.url}: HTTP ${res.status}`);
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(tmp));
  const got = await sha256(tmp);
  if (got !== asset.sha256) {
    await rm(tmp, { force: true });
    throw new Error(
      `${asset.file}: sha256 mismatch\n  expected ${asset.sha256}\n  got      ${got}\n` +
        "Upstream changed? Re-pin in this script and public/vendor/tinyasr/README.md.",
    );
  }
  await rename(tmp, dest);
  console.log(`✓ ${asset.file} verified`);
}

await mkdir(DIR, { recursive: true });
let failed = false;
for (const asset of ASSETS) {
  try {
    await download(asset);
  } catch (err) {
    failed = true;
    console.error(`✗ ${asset.file}: ${err.message}`);
  }
}
if (failed) {
  console.error(
    "\nSome assets failed to download. Without them the voice feature's " +
      "model download will 404 in production builds.",
  );
  process.exit(1);
}
