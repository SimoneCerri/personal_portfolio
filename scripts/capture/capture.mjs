// Records a short "panoramic" video + poster for each project.
// Each project can have a scripted demo in ./recipes.mjs (scroll, click, type, navigate);
// projects without one get a default tour (smooth scroll + hover).
//
// Usage:
//   node scripts/capture/capture.mjs --repos <dir with cloned repos> [--only slug1,slug2]
//
// Static repos are served from their folder (or the folder holding index.html);
// Vite repos are served from their `dist` folder (build them first with `vite build --base ./`).
// Output: public/media/<slug>.mp4, public/media/<slug>.webp, src/content/media.json

import { chromium } from "playwright";
import { createServer } from "node:http";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const OUT_DIR = path.join(ROOT, "public", "media");
const MANIFEST = path.join(ROOT, "src", "content", "media.json");
const CATALOG = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "content", "projects.json"), "utf8"),
);
const SKIP = new Set(["vue-hello"]);
let MAX_SECONDS = 16;

const recipesFile = path.join(import.meta.dirname, "recipes.mjs");
const { recipes = {} } = fs.existsSync(recipesFile) ? await import(`file://${recipesFile}`) : {};
// Laravel apps run as local servers; their recipes live in a separate file.
const laravelFile = path.join(import.meta.dirname, "recipes-laravel.mjs");
if (fs.existsSync(laravelFile)) {
  const { laravelRecipes = {} } = await import(`file://${laravelFile}`);
  Object.assign(recipes, laravelRecipes);
}

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, all) => {
    if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1]]);
    return pairs;
  }, []),
);
if (!args.repos) throw new Error("--repos <dir> is required");
const only = args.only ? new Set(args.only.split(",")) : null;
// --max <seconds>: longer videos for big apps. --url <origin>: record an app that is already running
// (e.g. a local Laravel server) instead of serving files from --repos.
if (args.max) MAX_SECONDS = Number(args.max);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
};

function serve(dir) {
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(dir, urlPath);
    if (!file.startsWith(dir)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory())
      file = path.join(file, "index.html");
    if (!fs.existsSync(file)) file = path.join(dir, "index.html"); // SPA fallback
    res.writeHead(200, {
      "content-type": MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function findRoot(repoDir, preview) {
  if (preview === "vite") {
    const dist = path.join(repoDir, "dist");
    if (!fs.existsSync(path.join(dist, "index.html")))
      throw new Error("dist/index.html missing (build first)");
    return dist;
  }
  if (fs.existsSync(path.join(repoDir, "index.html"))) return repoDir;
  const stack = [repoDir];
  while (stack.length) {
    const current = stack.shift();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === ".git" || entry.name === "node_modules") continue;
      const sub = path.join(current, entry.name);
      if (fs.existsSync(path.join(sub, "index.html"))) return sub;
      stack.push(sub);
    }
  }
  throw new Error("no index.html found");
}

// Red cursor dot so the viewer can follow the interactions in the video.
const CURSOR_SCRIPT = `
  window.addEventListener('DOMContentLoaded', () => {
    const dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;z-index:2147483647;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(255,31,61,.85);box-shadow:0 0 12px rgba(255,31,61,.9);pointer-events:none;transition:transform .12s;left:-50px;top:-50px';
    document.body.appendChild(dot);
    document.addEventListener('mousemove', e => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }, true);
    document.addEventListener('mousedown', () => dot.style.transform = 'scale(.6)', true);
    document.addEventListener('mouseup', () => dot.style.transform = 'scale(1)', true);
  });
`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The helper API that recipes.mjs is written against. Nothing here throws on a missing element. */
function helpers(page, origin) {
  const pointAt = async (selector, nth = 0) => {
    const locator = page.locator(selector).nth(nth);
    if (!(await locator.count())) return null;
    await locator.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
    const box = await locator.boundingBox().catch(() => null);
    if (!box) return null;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y, { steps: 14 });
    return { locator, x, y };
  };

  return {
    page,
    sleep,
    async scroll(to, duration = 2500) {
      const target = await page.evaluate((to) => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (to === "bottom") return max;
        if (to === "top") return 0;
        if (typeof to === "number") return Math.min(max, scrollY + to);
        const el = document.querySelector(to);
        return el ? Math.min(max, el.getBoundingClientRect().top + scrollY - 80) : scrollY;
      }, to);
      const startY = await page.evaluate(() => scrollY);
      const steps = Math.max(1, Math.round(duration / 40));
      for (let i = 1; i <= steps; i++) {
        const k = i / steps;
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        await page.evaluate((y) => scrollTo(0, y), startY + (target - startY) * eased);
        await sleep(40);
      }
    },
    async click(selector, { nth = 0 } = {}) {
      const hit = await pointAt(selector, nth);
      if (!hit) return;
      await sleep(120);
      await page.mouse.click(hit.x, hit.y).catch(() => {});
      await sleep(600);
    },
    async hover(selector, { nth = 0 } = {}) {
      if (await pointAt(selector, nth)) await sleep(500);
    },
    async type(selector, text, { enter = false } = {}) {
      const hit = await pointAt(selector);
      if (!hit) return;
      await page.mouse.click(hit.x, hit.y).catch(() => {});
      await hit.locator.fill("").catch(() => {});
      await page.keyboard.type(text, { delay: 55 });
      if (enter) await page.keyboard.press("Enter");
      await sleep(400);
    },
    async select(selector, value) {
      if (await pointAt(selector)) {
        await page
          .locator(selector)
          .first()
          .selectOption(value)
          .catch(() => {});
        await sleep(500);
      }
    },
    async goto(relativePath) {
      await page.goto(origin + relativePath, { waitUntil: "load", timeout: 8000 }).catch(() => {});
      await sleep(600);
    },
    async waitFor(selector, timeout = 5000) {
      await page.waitForSelector(selector, { timeout }).catch(() => {});
    },
  };
}

async function defaultTour(h) {
  await h.sleep(800);
  await h.scroll("bottom", 5000);
  await h.sleep(500);
  for (let i = 0; i < 3; i++) await h.hover("a, button, .card", { nth: i * 2 });
  await h.scroll("top", 2000);
  await h.sleep(600);
}

function encode(webm, slug, maxSeconds = MAX_SECONDS) {
  const mp4 = path.join(OUT_DIR, `${slug}.mp4`);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-ss",
    "0.8",
    "-i",
    webm,
    "-t",
    String(maxSeconds),
    "-vf",
    "scale=960:-2,fps=24",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "30",
    "-pix_fmt",
    "yuv420p",
    "-an",
    "-movflags",
    "+faststart",
    mp4,
  ]);
}

function poster(png, slug) {
  const webp = path.join(OUT_DIR, `${slug}.webp`);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-i",
    png,
    "-vf",
    "scale=960:-2",
    "-c:v",
    "libwebp",
    "-quality",
    "72",
    webp,
  ]);
}

async function capture(browser, project) {
  const recipe = recipes[project.slug];
  let server = null;
  // Recipe options: `url` = record an app already running there (e.g. a local Laravel server),
  // `php` = serve the repo (or a subfolder name) with PHP's built-in server, `max` = video length.
  const maxSeconds = recipe?.max ?? MAX_SECONDS;
  let origin = recipe?.url ?? args.url;
  let phpServer = null;
  if (!origin && recipe?.php) {
    const port = 8100 + Math.floor(Math.random() * 800);
    const docRoot = path.join(args.repos, project.slug, recipe.php === true ? "" : recipe.php);
    phpServer = spawn(
      process.env.PHP_BIN ?? "php",
      [
        // Hide notices/deprecations (old exercises on a new PHP): they would show local paths on screen.
        "-d",
        "display_errors=0",
        "-d",
        "error_reporting=0",
        "-S",
        `127.0.0.1:${port}`,
        "-t",
        docRoot,
      ],
      {
        cwd: docRoot,
        stdio: "ignore",
      },
    );
    await sleep(1200);
    origin = `http://127.0.0.1:${port}`;
  }
  if (!origin) {
    server = await serve(findRoot(path.join(args.repos, project.slug), project.preview));
    origin = `http://127.0.0.1:${server.address().port}`;
  }
  const tmp = fs.mkdtempSync(path.join(OUT_DIR, ".rec-"));

  // Optional setup (e.g. login) runs in a separate, unrecorded context;
  // its cookies are handed to the recorded one.
  let storageState;
  if (recipe?.setup) {
    const setupContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const setupPage = await setupContext.newPage();
    await recipe.setup(helpers(setupPage, origin));
    storageState = await setupContext.storageState();
    await setupContext.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: tmp, size: { width: 1280, height: 720 } },
    storageState,
  });
  await context.addInitScript(CURSOR_SCRIPT);
  const page = await context.newPage();
  page.on("dialog", (dialog) => setTimeout(() => dialog.accept("42").catch(() => {}), 900));

  try {
    await page
      .goto(origin + (recipe?.start ?? "/"), { waitUntil: "networkidle", timeout: 15000 })
      .catch(() => {});
    await sleep(1200);
    const png = path.join(tmp, "poster.png");
    await page.screenshot({ path: png });
    poster(png, project.slug);

    const run = recipes[project.slug] ?? defaultTour;
    await Promise.race([run(helpers(page, origin)), sleep((maxSeconds + 4) * 1000)]);
    await sleep(400);
  } finally {
    await context.close();
    server?.close();
    phpServer?.kill();
  }

  const webm = fs.readdirSync(tmp).find((f) => f.endsWith(".webm"));
  encode(path.join(tmp, webm), project.slug, maxSeconds);
  fs.rmSync(tmp, { recursive: true, force: true });
  return { video: `/media/${project.slug}.mp4`, image: `/media/${project.slug}.webp` };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const targets = CATALOG.filter(
  (p) =>
    (p.preview === "static" ||
      p.preview === "vite" ||
      recipes[p.slug]?.url ||
      recipes[p.slug]?.php ||
      (args.url && only)) &&
    !SKIP.has(p.slug) &&
    (!only || only.has(p.slug)),
).sort((a, b) => b.date.localeCompare(a.date));

const browser = await chromium.launch();
for (const project of targets) {
  const started = Date.now();
  try {
    manifest[project.slug] = await capture(browser, project);
    console.log(
      `OK   ${project.slug} (${((Date.now() - started) / 1000).toFixed(1)}s)${recipes[project.slug] ? "" : " [default tour]"}`,
    );
  } catch (error) {
    console.log(`FAIL ${project.slug}: ${error.message.split("\n")[0]}`);
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
}
await browser.close();
