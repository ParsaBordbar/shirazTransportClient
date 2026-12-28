# Vendored TinyASR runtime + model assets

On-device speech recognition for voice trip input.

## What lives here

| File                   | Size   | In git?          | Source                                                                                                 |
| ---------------------- | ------ | ---------------- | ------------------------------------------------------------------------------------------------------ |
| `tinyasr.wasm`         | 886 KB | yes              | `dkaraush/tinyasr` `web/tinyasr.wasm` (single-thread, SIMD128)                                         |
| `tinyasr-relaxed.wasm` | 881 KB | yes              | same repo, `web/tinyasr-relaxed.wasm` (SIMD128 + Relaxed SIMD; preferred when the browser supports it) |
| `silero_vad.onnx.gz`   | 1.9 MB | **no** (fetched) | `TelegramMessenger/TinyASR` `models/silero_vad.onnx.gz` — Silero VAD, MIT                              |
| `en-fa.tzf.gz`         | 30 MB  | **no** (fetched) | `TelegramMessenger/TinyASR` `models/en-fa.tzf.gz` — bilingual English/Persian pack                     |

## Pins (sha256)

```
feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7  tinyasr.wasm
02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d  tinyasr-relaxed.wasm
4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13  silero_vad.onnx.gz
026ec5da9f9eede7619f2c18e1fe2766a389dd6368f998572d2edc7cb9e36411  en-fa.tzf.gz
```

Upstream wasm binaries pinned to `dkaraush/tinyasr` commit
`39021c5372df3d311c9968583c60331e03ab097b` (2026-12-23). To upgrade: re-download,
re-hash, update the pins here and in `scripts/fetch-tinyasr-assets.mjs`.

## Fetching the non-committed assets

```sh
node scripts/fetch-tinyasr-assets.mjs
```

Downloads the two `.gz` files into this folder and verifies their sha256. Run once
per machine / deploy server before `vite build` (the build copies this folder into
`dist/`, so a build without them produces an app whose voice download will 404).
`deploy/deploy-client.sh` runs it automatically.

## License

Everything here is GPL-3.0-or-later — TinyASR code and weights
(`dkaraush/tinyasr`, `TelegramMessenger/TinyASR`), Silero VAD is MIT inside that
tree, and this app is GPL-3.0-or-later, so bundling is permitted. The TinyASR model
card asks apps using the weights to keep their source open; this app complies.
Keep this attribution if you move or copy these files.

## Runtime API (extracted from the upstream web demo)

- Audio: **16 kHz mono Float32 PCM**. Mic captured at the device rate and resampled
  to 16 kHz in an AudioWorklet (linear interpolation over a 3-tap average).
- Relevant wasm exports: `tinyasr_alloc`, `tinyasr_dealloc`, `tinyasr_load`
  (takes model bytes + VAD bytes), `tinyasr_session_new/push/finish/free`
  (streaming), `tinyasr_file_new/push/next/position/finish/lang/free` (whole-clip
  pass), `tinyasr_clock`. Imports: `env.now` returning seconds.
- `tinyasr_load` requires the **decompressed** VAD bytes; packs are gunzipped
  client-side with `DecompressionStream("gzip")` before use.
- Events JSON from `session_finish` / `file_next`: `{type:"commit"|"replace"|"partial", words:[{text, start, join}]}`
- Single-thread build needs no COOP/COEP headers (the MT build does).
