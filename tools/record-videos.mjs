/**
 * Records every bundled story as a native-resolution (1179×2556) video —
 * the exact panel resolution of an iPhone 15 Pro screen recording.
 *
 * Usage:  node tools/record-videos.mjs [storyId ...]
 * Output: videos/<id>.webm + videos/<id>.mp4 (H.264, requires ffmpeg)
 */
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync, existsSync } from "node:fs";

const BASE = process.env.SIM_URL ?? "http://localhost:3777";
const ZOOM = 3;
const WIDTH = 393 * ZOOM;
const HEIGHT = 852 * ZOOM;

const ALL_STORIES = [
  "wrong-number",
  "cat-dad",
  "ex-at-2am",
  "sunday-shift",
  "inside-package",
];
const stories = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ALL_STORIES;

mkdirSync("videos", { recursive: true });

const browser = await chromium.launch();

for (const id of stories) {
  const ctx = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    recordVideo: { dir: "videos/.tmp", size: { width: WIDTH, height: HEIGHT } },
  });
  const page = await ctx.newPage();

  const started = Date.now();
  await page.goto(`${BASE}/?script=${id}&autorun=1&rec=1&zoom=${ZOOM}`);
  await page.waitForSelector('[data-testid="sim-complete"]', {
    state: "attached",
    timeout: 240_000,
  });
  // hold the final frame for a beat, like a real recording would
  await page.waitForTimeout(1200);

  const video = page.video();
  await ctx.close();
  const tmpPath = await video.path();
  const webm = `videos/${id}.webm`;
  renameSync(tmpPath, webm);

  // H.264 MP4 for direct social upload; trim the pre-paint flash and
  // normalize to a constant 60fps — a real iOS screen recording is CFR
  // 60/30fps, so a variable-rate source reads as "not a phone capture".
  let mp4 = "";
  try {
    mp4 = `videos/${id}.mp4`;
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-ss",
        "0.7",
        "-i",
        webm,
        "-vf",
        "fps=60", // resample to a steady 60fps timeline
        "-r",
        "60",
        "-fps_mode",
        "cfr", // constant frame rate, like ReplayKit output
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
  } catch {
    mp4 = "(ffmpeg unavailable — webm only)";
  }

  console.log(
    `✓ ${id} — ${((Date.now() - started) / 1000).toFixed(1)}s of footage → ${webm}${mp4.startsWith("videos/") ? ` + ${mp4}` : ""}`,
  );
}

if (existsSync("videos/.tmp"))
  rmSync("videos/.tmp", { recursive: true, force: true });
await browser.close();
console.log("done");
