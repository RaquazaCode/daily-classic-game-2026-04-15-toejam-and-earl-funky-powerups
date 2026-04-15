import { chromium } from "playwright";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const artifactsDir = join(root, "artifacts", "playwright");
mkdirSync(artifactsDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const page = await context.newPage();

await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
await page.waitForTimeout(300);
await page.screenshot({ path: join(artifactsDir, "screen-start.png") });

const clips = [
  {
    name: "clip-01-opening-roam",
    setup: async () => {
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowDown");
      await page.evaluate(() => window.advanceTime(2200));
      await page.waitForTimeout(100);
    }
  },
  {
    name: "clip-02-funky-effect-cycle",
    setup: async () => {
      await page.evaluate(() => window.advanceTime(2600));
      await page.waitForTimeout(100);
    }
  },
  {
    name: "clip-03-pressure-finish",
    setup: async () => {
      await page.evaluate(() => window.advanceTime(4000));
      await page.waitForTimeout(100);
    }
  }
];

for (const clip of clips) {
  const framesDir = join(artifactsDir, `${clip.name}-frames`);
  mkdirSync(framesDir, { recursive: true });
  await clip.setup();

  for (let i = 0; i < 20; i += 1) {
    await page.screenshot({ path: join(framesDir, `${String(i).padStart(3, "0")}.png`) });
    await page.waitForTimeout(60);
  }

  const gifPath = join(artifactsDir, `${clip.name}.gif`);
  try {
    execSync(
      `ffmpeg -y -hide_banner -loglevel error -framerate 12 -i "${framesDir}/%03d.png" -vf "fps=12,scale=960:-1:flags=lanczos" "${gifPath}"`
    );
  } catch {
    if (!existsSync(gifPath)) {
      const fallbackPng = join(framesDir, "000.png");
      if (existsSync(fallbackPng)) {
        execSync(`sips -s format gif "${fallbackPng}" --out "${gifPath}"`, { stdio: "ignore" });
      }
    }
  }

  await page.screenshot({ path: join(artifactsDir, `${clip.name}.png`) });
}

await page.screenshot({ path: join(artifactsDir, "screen-final.png") });
console.log(await page.evaluate(() => window.render_game_to_text()));
await browser.close();
