// Record a slow scroll of a public web page as vertical B-roll.
//   node record_screen.mjs <url> <out.mp4> [--from 0] [--to 3000] [--seconds 6] [--zoom 2]
// Needs: npm i playwright && npx playwright install chromium, plus ffmpeg.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const [url, out, ...rest] = process.argv.slice(2);
if (!/^https?:\/\//.test(url ?? "") || !out) {
  console.error("usage: record_screen.mjs <url> <out.mp4> [--from 0] [--to 3000] [--seconds 6] [--zoom 2]");
  process.exit(1);
}
const opt = (name, fallback) => {
  const i = rest.indexOf(`--${name}`);
  return i < 0 ? fallback : Number(rest[i + 1]);
};
const from = opt("from", 0), to = opt("to", 3000), seconds = opt("seconds", 6), zoom = opt("zoom", 2);
const size = { width: 1080, height: 1920 };
const dir = mkdtempSync(join(tmpdir(), "screen-"));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: size, recordVideo: { dir, size } });
  const page = await ctx.newPage();
  const born = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.evaluate((z) => { document.documentElement.style.zoom = String(z); }, zoom);
  await page.waitForTimeout(2000);
  await page.evaluate((y) => window.scrollTo(0, y), from);
  await page.waitForTimeout(400);
  const lead = (Date.now() - born) / 1000;
  await page.evaluate(([a, b, ms]) => new Promise((done) => {
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      window.scrollTo(0, a + (b - a) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2));
      p < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  }), [from, to, seconds * 1000]);
  await page.waitForTimeout(300);
  await ctx.close();
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(lead), "-i", await page.video().path(),
    "-t", String(seconds), "-r", "30", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", out]);
  console.log(out);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
