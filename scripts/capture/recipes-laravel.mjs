// Scripted demo tours for the Laravel projects (and the Vue fronts that talk to them).
// Each app runs locally with invented demo data (SQLite + a DemoSeeder) on its own port;
// `url` points capture.mjs at that server instead of serving files. Login, when needed,
// happens in `setup` (unrecorded); the demo user is demo@example.com / "password" (local only).
// Rough timings of the helpers: click ≈ 1 s, hover ≈ 0.7 s, type ≈ 0.8 s + 55 ms per character.

/** Logs in through the Breeze/UI login form in the unrecorded setup context. */
async function login(h) {
  await h.goto("/login");
  await h.type("#email", "demo@example.com");
  await h.type("#password", "password");
  await h.click('button[type="submit"]');
  await h.waitFor("nav", 5000);
}

/**
 * Attaches one of the app's own demo images to a file input, so the create form
 * shows a real upload (the image is fetched from the running app's storage).
 */
async function attachImage(h, selector, storagePath, name) {
  try {
    const res = await fetch(new URL(storagePath, h.page.url()));
    if (!res.ok) return;
    const buffer = Buffer.from(await res.arrayBuffer());
    await h.hover(selector);
    await h.page.setInputFiles(selector, { name, mimeType: "image/webp", buffer });
    await h.sleep(400);
  } catch {
    // no image: the form still saves without one
  }
}

/** Moves the mouse along a straight line in small steps (for hover / parallax effects). */
async function sweep(h, from, to, steps = 40) {
  await h.page.mouse.move(from[0], from[1]).catch(() => {});
  await h.page.mouse.move(to[0], to[1], { steps }).catch(() => {});
}

export const laravelRecipes = {
  // Support ticket back office (Laravel + Breeze): ticket list, filters by status and category,
  // ticket detail with inline status change, then a new ticket created and saved.
  "full-stack-ticket-platform": Object.assign(
    async (h) => {
      await h.sleep(700);
      await h.hover("table a:has(.fa-eye)", { nth: 0 });
      await h.select('select[name="status"]', "IN_PROGRESS");
      await h.select('select[name="category_id"]', "9");
      await h.click('button[type="submit"]:has(.fa-filter)');
      await h.sleep(900);
      await h.click("table a:has(.fa-eye)", { nth: 0 });
      await h.sleep(900);
      await h.click("#statusButton");
      await h.select("#statusForm select", "CLOSED");
      await h.click('#statusForm button[type="submit"]');
      await h.sleep(1100);
      await h.click('a[href$="/admin/tickets/create"]');
      await h.type("#title", "Checkout page blank on Safari");
      await h.select("#category_id", "4");
      await h.select("#operator_id", "1");
      await h.select("#status", "ASSIGNED");
      await h.type("#description", "Blank page on iOS since the last deploy.");
      await h.click('button[type="submit"]');
      await h.sleep(1400);
    },
    {
      url: "http://127.0.0.1:8021",
      start: "/admin/tickets",
      max: 24,
      async setup(h) {
        await login(h);
      },
    },
  ),

  // Portfolio back office + JSON API: projects table with images, project detail with type and
  // technologies, a new project created with image upload, the contact-form inbox, then the raw API.
  "laravel-api": Object.assign(
    async (h) => {
      await h.sleep(700);
      await h.click("table a:has(.fa-eye)", { nth: 1 });
      await h.sleep(900);
      await h.goto("/admin/projects/create");
      await h.type("#title", "Ticket Platform Back Office");
      await h.select("#type_id", "7");
      await h.click("#tech-3");
      await h.click("#tech-9");
      await attachImage(
        h,
        "#img",
        "/storage/uploads/landing-page-service.webp",
        "ticket-platform.webp",
      );
      await h.type("#content", "Support tickets with status filters.");
      await h.click('button[type="submit"]');
      await h.sleep(1100);
      await h.goto("/admin/emails");
      await h.click("table a:has(.fa-eye)", { nth: 0 });
      await h.sleep(1000);
      await h.goto("/api/projects");
      await h.click('input[type="checkbox"]');
      await h.sleep(1000);
    },
    {
      url: "http://127.0.0.1:8022",
      start: "/admin/projects",
      max: 24,
      async setup(h) {
        await login(h);
      },
    },
  ),

  // Warehouse back office: welcome page, dashboard, paginated inventory and the stock counter
  // on an item (+ / - buttons update the quantity). Only the inventory controller has logic.
  "laravel-warehouse": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.scroll("bottom", 1000);
      await h.goto("/admin");
      await h.sleep(400);
      await h.click('a[href$="/admin/inventories"]');
      await h.sleep(600);
      await h.hover("table tbody tr", { nth: 0 });
      await h.hover("table tbody tr", { nth: 2 });
      await h.click('.pagination a[href$="page=2"]:not([rel])');
      await h.sleep(700);
      await h.click("table a:has(.fa-eye)", { nth: 1 });
      await h.sleep(600);
      await h.click('form[action*="increase"] button');
      await h.click('form[action*="increase"] button');
      await h.click('form[action*="decrease"] button');
      await h.sleep(500);
      await h.click('a[href$="/admin/inventories"]');
      await h.sleep(1200);
    },
    {
      url: "http://127.0.0.1:8023",
      start: "/",
      max: 20,
      async setup(h) {
        await login(h);
      },
    },
  ),

  // Vue 3 front of laravel-api: home, project cards loaded from /api/projects, a project page,
  // then the contact form posts to /api/contacts (the message lands in the back-office inbox).
  "vite-boolfolio": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.click('header a[href="/projects"]');
      await h.waitFor(".card", 4000);
      await h.sleep(600);
      await h.hover(".card", { nth: 1 });
      await h.scroll(600, 550);
      await h.click(".card", { nth: 2 });
      await h.sleep(1100);
      await h.scroll(420, 500);
      await h.click('header a[href="/contacts"]');
      await h.sleep(500);
      await h.type("#name", "Laura Mancini");
      await h.type("#email", "laura@studiolumen.it");
      await h.type("#message", "Hi Simone, are you free for a call?");
      await h.click('form button[type="submit"]');
      await h.waitFor(".alert-success", 4000);
      await h.scroll("top", 250);
      await h.sleep(1300);
    },
    { url: "http://127.0.0.1:8024", start: "/", max: 24 },
  ),

  // "Boolgard" splash page (Vue): layered forest with mouse parallax on trees, logo and button,
  // plus the music toggle. The character API was never built, so only the splash is shown.
  "project-rpg-front": Object.assign(
    async (h) => {
      await h.sleep(1200);
      await sweep(h, [200, 200], [1080, 520]);
      await sweep(h, [1080, 520], [180, 560]);
      await sweep(h, [180, 560], [1100, 150]);
      await h.hover(".join-button");
      await h.sleep(800);
      await h.click(".audio-button");
      await h.sleep(600);
      await sweep(h, [1200, 40], [640, 360], 50);
      await sweep(h, [640, 360], [300, 650], 40);
      await sweep(h, [300, 650], [1150, 300], 50);
      await h.click(".mute-button");
      await h.sleep(500);
      await h.hover(".join-button");
      await h.sleep(1500);
    },
    { url: "http://127.0.0.1:8025", start: "/", max: 16 },
  ),

  // First Laravel steps: Blade views returned by closures in routes/web.php, with data passed in.
  "laravel-primi-passi": Object.assign(
    async (h) => {
      await h.sleep(1500);
      await h.hover('a[href="/contacts"]');
      await h.click('a[href="/about"]');
      await h.sleep(2600);
      await h.hover("main p", { nth: 1 });
      await h.hover("main p", { nth: 3 });
      await h.goto("/");
      await h.sleep(800);
      await h.click('a[href="/contacts"]');
      await h.sleep(2500);
    },
    { url: "http://127.0.0.1:8026", start: "/", max: 16 },
  ),

  // Model + controller: Movie and Tv Eloquent models read by a PageController into Blade cards.
  "laravel-model-controller": Object.assign(
    async (h) => {
      await h.sleep(1000);
      await h.hover(".card", { nth: 1 });
      await h.click(".card", { nth: 0 });
      await h.sleep(700);
      await h.hover(".card", { nth: 2 });
      await h.scroll("bottom", 900);
      await h.click('nav a[href$="/tv_series"]');
      await h.sleep(800);
      await h.hover(".card", { nth: 3 });
      await h.scroll("bottom", 700);
      await h.sleep(800);
    },
    { url: "http://127.0.0.1:8027", start: "/", max: 16 },
  ),

  // Migrations + seeders: a trains table filled by a seeder, listed as cards with a detail page.
  "laravel-migration-seeder": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.click('nav a[href$="/trains"]');
      await h.sleep(700);
      await h.hover(".card", { nth: 1 });
      await h.hover(".card", { nth: 6 });
      await h.click(".card", { nth: 5 });
      await h.sleep(1500);
      await h.click('nav a[href$="/trains"]');
      await h.sleep(500);
      await h.scroll(900, 1500);
      await h.hover(".card", { nth: 13 });
      await h.sleep(800);
    },
    { url: "http://127.0.0.1:8028", start: "/", max: 16 },
  ),

  // DC Comics in Blade: comics from a config file rendered as a grid, with a detail page per comic.
  "laravel-comics": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.scroll(560, 600);
      await h.hover(".comic_link", { nth: 1 });
      await h.hover(".comic_link", { nth: 4 });
      await h.click(".comic_link", { nth: 3 });
      await h.sleep(1000);
      await h.scroll(600, 700);
      await h.sleep(600);
      await h.click('nav a[href$="/comics"]');
      await h.sleep(500);
      await h.scroll(560, 500);
      await h.hover(".comic_link", { nth: 9 });
      await h.sleep(800);
    },
    { url: "http://127.0.0.1:8029", start: "/comics", max: 18 },
  ),

  // Auth step: Breeze login protecting an admin CRUD of projects (list, detail, create with image).
  "laravel-auth": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.hover("table img", { nth: 0 });
      await h.click("table a:has(.fa-eye)", { nth: 0 });
      await h.sleep(1000);
      await h.goto("/admin/projects/create");
      await h.type("#title", "Weather Dashboard in Vue");
      await h.type("#url1", "https://github.com/SimoneCerri/vue-weather");
      await attachImage(h, "#img", "/storage/uploads/landing-page-service.webp", "weather.webp");
      await h.type("#content", "Five-day forecast with city search and charts.");
      await h.click('button[type="submit"]');
      await h.sleep(1000);
      await h.hover("table img", { nth: 0 });
      await h.sleep(800);
    },
    {
      url: "http://127.0.0.1:8030",
      start: "/admin/projects",
      max: 20,
      async setup(h) {
        await login(h);
      },
    },
  ),

  // One-to-many step: projects belong to a Type. Adds a type, then reassigns a project's type.
  "laravel-one-to-many": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.hover("table tbody tr", { nth: 1 });
      await h.click('a[href$="/admin/types/create"]');
      await h.type("#name", "Tailwind");
      await h.click('button[type="submit"]');
      await h.sleep(1000);
      await h.click('nav a[href$="/admin/projects"]');
      await h.sleep(600);
      await h.click("table a:has(.fa-pencil)", { nth: 0 });
      await h.sleep(500);
      await h.scroll("#type_id", 350);
      await h.select("#type_id", "3");
      await h.click('button[type="submit"]');
      await h.sleep(900);
      await h.click("table a:has(.fa-eye)", { nth: 0 });
      await h.sleep(800);
      await h.scroll(450, 450);
      await h.sleep(800);
    },
    {
      url: "http://127.0.0.1:8031",
      start: "/admin/types",
      max: 20,
      async setup(h) {
        await login(h);
      },
    },
  ),

  // Many-to-many step: projects get Technologies through a pivot table, picked with checkboxes.
  "laravel-many-to-many": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.hover("table tbody tr", { nth: 2 });
      await h.goto("/admin/projects/create");
      await h.type("#title", "Booking Page for a Studio");
      await h.select("#type_id", "7");
      await h.click("#tech-3");
      await h.click("#tech-9");
      await h.click("#tech-10");
      await h.click("#tech-14");
      await attachImage(h, "#img", "/storage/uploads/landing-page-service.webp", "booking.webp");
      await h.type("#content", "Laravel booking page with calendar slots.");
      await h.click('button[type="submit"]');
      await h.sleep(1000);
      await h.scroll(450, 450);
      await h.sleep(1000);
    },
    {
      url: "http://127.0.0.1:8032",
      start: "/admin/technologies",
      max: 20,
      async setup(h) {
        await login(h);
      },
    },
  ),
};
