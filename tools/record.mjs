/**
 * Record any chat script to a native-resolution (1179×2556) iPhone screen
 * recording — the core of the framework.
 *
 *   node tools/record.mjs <script.json> [options]
 *   node tools/record.mjs <bundled-story-id> [options]   # e.g. cat-dad
 *
 * Options:
 *   --out <file>     output path (default: videos/<name>.(webm|mp4))
 *   --skin <id>      override the skin in the script
 *   --zoom <n>       capture scale (default 3 → 1179×2556, true iPhone 15 Pro)
 *   --url <base>     dev server base (default http://localhost:3777 or $SIM_URL)
 *   --webm           keep WebM only, skip the H.264/MP4 transcode
 *
 * Requires the dev server running (npm run dev -- --port 3777) and, for MP4,
 * ffmpeg on PATH. The script is injected via window.__SCRIPT__, so it never
 * has to be one of the bundled stories.
 */
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  renameSync,
  rmSync,
  existsSync,
  readFileSync,
} from "node:fs";
import { basename } from "node:path";

function parseArgs(argv) {
  const positional = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--webm") opts.webm = true;
    else if (a.startsWith("--")) opts[a.slice(2)] = argv[++i];
    else positional.push(a);
  }
  return { positional, opts };
}

const { positional, opts } = parseArgs(process.argv.slice(2));
if (positional.length === 0) {
  console.error(
    "usage: node tools/record.mjs <script.json | story-id> [--out f.mp4] [--skin id] [--zoom 3] [--webm]",
  );
  process.exit(1);
}

const BASE = opts.url ?? process.env.SIM_URL ?? "http://localhost:3777";
const ZOOM = Number(opts.zoom ?? 3);
const WIDTH = 393 * ZOOM;
const HEIGHT = 852 * ZOOM;

const target = positional[0];
const isFile = existsSync(target) && target.endsWith(".json");
let script = null;
let name;
if (isFile) {
  script = JSON.parse(readFileSync(target, "utf8"));
  if (opts.skin) script.skin = opts.skin;
  name = script.id || basename(target).replace(/\.json$/, "");
} else {
  name = target; // bundled story id resolved by the app via ?script=
}

mkdirSync("videos", { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
  recordVideo: { dir: "videos/.tmp", size: { width: WIDTH, height: HEIGHT } },
});
const page = await ctx.newPage();

// Inject the script before any app code runs, so the page renders it directly.
if (script) {
  await page.addInitScript((s) => {
    window.__SCRIPT__ = s;
  }, script);
}

const query = new URLSearchParams({
  autorun: "1",
  rec: "1",
  zoom: String(ZOOM),
});
if (!script) query.set("script", name);
if (opts.skin) query.set("skin", opts.skin);

const started = Date.now();
await page.goto(`${BASE}/?${query.toString()}`);
await page.waitForSelector('[data-testid="sim-complete"]', {
  state: "attached",
  timeout: 240_000,
});
await page.waitForTimeout(1200); // hold the final frame, like a real recording

const video = page.video();
await ctx.close();
const tmpPath = await video.path();
const webm =
  opts.out && opts.out.endsWith(".webm") ? opts.out : `videos/${name}.webm`;
renameSync(tmpPath, webm);

let out = webm;
if (!opts.webm) {
  const mp4 =
    opts.out && opts.out.endsWith(".mp4") ? opts.out : `videos/${name}.mp4`;
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-ss",
        "0.7", // trim the pre-paint flash
        "-i",
        webm,
        "-vf",
        "fps=60",
        "-r",
        "60",
        "-fps_mode",
        "cfr", // constant 60fps, like ReplayKit output
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        mp4,
      ],
      { stdio: "pipe" },
    );
    out = mp4;
    if (!opts.out) rmSync(webm, { force: true });
  } catch {
    console.warn("ffmpeg unavailable — keeping WebM only");
  }
}

if (existsSync("videos/.tmp"))
  rmSync("videos/.tmp", { recursive: true, force: true });
await browser.close();
console.log(
  `✓ ${name} — ${((Date.now() - started) / 1000).toFixed(1)}s → ${out}`,
);
