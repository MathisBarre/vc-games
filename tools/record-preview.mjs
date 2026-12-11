// Enregistre un court aperçu muet d'un jeu (notre propre capture) dans videos/<id>.mp4.
// Usage : node tools/record-preview.mjs <id> [<id>…]     (nécessite playwright-core, Chrome et ffmpeg)
// Variables : WAIT (ms avant d'enregistrer, 12000), SECONDS (durée, 6), KEYS (touches à maintenir, ex. "ArrowUp,ArrowRight")
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data/games.js"), "utf8"), sandbox);
const ids = process.argv.slice(2);
const games = sandbox.window.GAMES.filter((g) => ids.includes(g.id));
const WAIT = Number(process.env.WAIT || 12000);
const SECONDS = Number(process.env.SECONDS || 6);
const KEYS = (process.env.KEYS || "").split(",").filter(Boolean);

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--enable-unsafe-webgpu", "--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist", "--mute-audio"] });
for (const game of games) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "preview-"));
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  try {
    await page.goto(game.url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(WAIT);
    await page.mouse.click(480, 300).catch(() => {});
    for (const key of KEYS) await page.keyboard.down(key);
    const started = Date.now();
    let n = 0;
    while (Date.now() - started < SECONDS * 1000) {
      await page.screenshot({ path: path.join(dir, String(n++).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 85 });
    }
    const fps = Math.max(4, Math.round(n / ((Date.now() - started) / 1000)));
    fs.mkdirSync(path.join(ROOT, "videos"), { recursive: true });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(dir, "%04d.jpg"),
      "-vf", "scale=640:360:flags=lanczos,fps=" + Math.min(fps, 24), "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
      path.join(ROOT, "videos", game.id + ".mp4")]);
    console.log(game.id, n + " images", fps + " i/s", Math.round(fs.statSync(path.join(ROOT, "videos", game.id + ".mp4")).size / 1024) + " Ko");
  } catch (error) {
    console.log(game.id, "ÉCHEC", error.message.split("\n")[0]);
  }
  await page.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
await browser.close();
