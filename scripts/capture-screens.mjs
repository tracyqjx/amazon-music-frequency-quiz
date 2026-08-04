/**
 * Capture quiz + result screens as PNGs (phone 393×852).
 *
 * Usage:
 *   npm run capture
 *
 * Writes to: exports/screenshots/
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "../exports/screenshots");
const BASE = process.env.CAPTURE_URL || "http://127.0.0.1:5173";
const W = 393;
const H = 852;

const ARCHETYPES = [
  "dreamer",
  "philosopher",
  "alchemist",
  "curator",
  "maverick",
  "igniter",
  "anchor",
  "empath"
];

async function shot(page, name) {
  const file = path.join(OUT, `${name}.png`);
  await page.locator(".app-stage").screenshot({ path: file });
  console.log("✓", path.relative(process.cwd(), file));
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 2
  });

  // Quiz questions — left and right selections for Q1, then each question with left selected
  for (let q = 0; q < 5; q++) {
    await page.goto(`${BASE}/?screen=quiz&q=${q}&side=left&capture=1`, {
      waitUntil: "networkidle"
    });
    await page.waitForTimeout(400);
    await shot(page, `quiz-q${q + 1}-left`);

    await page.goto(`${BASE}/?screen=quiz&q=${q}&side=right&capture=1`, {
      waitUntil: "networkidle"
    });
    await page.waitForTimeout(400);
    await shot(page, `quiz-q${q + 1}-right`);
  }

  // Idle first question (no selection)
  await page.goto(`${BASE}/?screen=quiz&q=0&capture=1`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await shot(page, "quiz-q1-idle");

  // All archetype results
  for (const id of ARCHETYPES) {
    await page.goto(`${BASE}/?screen=result&archetype=${id}&capture=1`, {
      waitUntil: "networkidle"
    });
    await page.waitForTimeout(900);
    await shot(page, `result-${id}`);
  }

  // Browse homepage with Frequency drift notification
  for (const id of ARCHETYPES) {
    await page.goto(`${BASE}/?screen=browse&archetype=${id}&capture=1`, {
      waitUntil: "networkidle"
    });
    await page.waitForTimeout(700);
    await shot(page, `browse-drift-${id}`);
  }

  await browser.close();
  console.log(`\nDone → ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
