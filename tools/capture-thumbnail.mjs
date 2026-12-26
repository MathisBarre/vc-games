// Capture la vignette 16:9 d'un jeu dans captures/<id>.webp (960x540).
// Usage : node tools/capture-thumbnail.mjs <id> [<id>…]     (nécessite playwright ou playwright-core, Chromium et ffmpeg)
// Variables : WAIT (ms avant la capture, 12000), CLICK=1 (clique au centre pour lancer la partie, puis attend encore WAIT)
//             CHANNEL=chrome (utilise le Chrome installé plutôt que le Chromium de Playwright)
// À relire avant de publier : un écran de chargement ou un bandeau de cookies ne fait pas une bonne vignette.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const load = () => { try { return require("playwright-core"); } catch { return require("playwright"); } };
const { chromium } = load();

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data/games.js"), "utf8"), sandbox);
const ids = process.argv.slice(2);
const games = sandbox.window.GAMES.filter((g) => ids.includes(g.id));
const WAIT = Number(process.env.WAIT || 12000);

for (const id of ids) {
  if (!games.some((g) => g.id === id)) {
    console.log(id, "ÉCHEC", "absent de data/games.js");
    process.exitCode = 1;
  }
}

const browser = await chromium.launch({ channel: process.env.CHANNEL || undefined, headless: true, args: ["--enable-unsafe-webgpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--mute-audio"] });
for (const game of games) {
  const png = path.join(os.tmpdir(), `thumb-${process.pid}-${game.id}.png`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    const response = await page.goto(game.url, { waitUntil: "domcontentloaded", timeout: 30000 });
    if (response && !response.ok()) throw new Error("HTTP " + response.status());
    await page.waitForTimeout(WAIT);
    if (process.env.CLICK) {
      await page.mouse.click(640, 360);
      await page.waitForTimeout(WAIT);
    }
    await page.screenshot({ path: png, timeout: 60000 });
    const out = path.join(ROOT, "captures", game.id + ".webp");
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-vf", "scale=960:540:flags=lanczos", "-c:v", "libwebp", "-quality", "78", "-frames:v", "1", out]);
    console.log(game.id, Math.round(fs.statSync(out).size / 1024) + " Ko");
  } catch (error) {
    console.log(game.id, "ÉCHEC", error.message.split("\n")[0]);
    process.exitCode = 1;
  }
  await page.close();
  fs.rmSync(png, { force: true });
}
await browser.close();
