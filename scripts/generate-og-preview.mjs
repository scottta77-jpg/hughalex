import { access, mkdir, stat } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const template = resolve(root, "scripts/og-preview/index.html");
const output = resolve(root, "public/assets/og-preview.png");

// Prefer an explicit browser, then Puppeteer’s download, then installed Chrome.
const candidates = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  await puppeteer.executablePath(),
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  process.env.PROGRAMFILES && resolve(process.env.PROGRAMFILES, "Google/Chrome/Application/chrome.exe"),
].filter(Boolean);

let executablePath;
for (const candidate of candidates) {
  try {
    await access(candidate, constants.X_OK);
    executablePath = candidate;
    break;
  } catch {
    // Try the next browser location.
  }
}
if (!executablePath) {
  throw new Error("Chrome not found. Run `npx puppeteer browsers install chrome` or set PUPPETEER_EXECUTABLE_PATH.");
}

await mkdir(dirname(output), { recursive: true });
const browser = await puppeteer.launch({ headless: true, executablePath });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(template).href, { waitUntil: "load" });
  await page.evaluate(async () => {
    const images = [...document.images];
    if (images.length !== 5) throw new Error("The collage must contain exactly five images.");
    await Promise.all(images.map((image) => image.decode()));
    if (images.some((image) => !image.naturalWidth)) throw new Error("A collage image failed to load.");
  });
  await page.screenshot({ path: output, type: "png", captureBeyondViewport: false });
  const { size } = await stat(output);
  console.log(`Created public/assets/og-preview.png (1200×630, ${Math.round(size / 1024)} KB)`);
} finally {
  await browser.close();
}
