/**
 * Dev-only: capture key simulator states to /tmp/mr-shots/ at 2x so we can
 * eyeball them against real iOS captures. Not part of the product.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.SIM_URL ?? "http://localhost:3777";
const OUT = process.env.OUT ?? "/tmp/mr-shots";
mkdirSync(OUT, { recursive: true });

const ZOOM = 2;
const W = 393 * ZOOM;
const H = 852 * ZOOM;

const SHOTS = process.env.SHOTS
  ? JSON.parse(process.env.SHOTS)
  : [
      { name: "imsg-instant", q: "skin=imessage&instant=1" },
      { name: "imsg-keyboard", q: "skin=imessage&kb=1" },
      { name: "imsg-they-typing", q: "skin=imessage&they=1" },
      { name: "whatsapp-instant", q: "skin=whatsapp&instant=1" },
      { name: "instagram-instant", q: "skin=instagram&instant=1" },
      { name: "messenger-instant", q: "skin=messenger&instant=1" },
      { name: "discord-instant", q: "skin=discord&instant=1" },
      { name: "tiktok-instant", q: "skin=tiktok&instant=1" },
    ];

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1,
});
const page = await ctx.newPage();

for (const s of SHOTS) {
  await page.goto(`${BASE}/?autorun=1&rec=1&zoom=${ZOOM}&${s.q}`);
  await page.waitForSelector('[data-testid="device-screen"]');
  await page.waitForTimeout(s.wait ?? 1400);
  await page.screenshot({ path: `${OUT}/${s.name}.png` });
  console.log(`✓ ${s.name}`);
}

await browser.close();
console.log("done →", OUT);
