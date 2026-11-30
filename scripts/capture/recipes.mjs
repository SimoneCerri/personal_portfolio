// Scripted demo tours for capture.mjs: one async recipe per project slug.
// Each recipe runs on a page already loaded at the site root (1280x720) and should last 10–16 s.
// Rough timings of the helpers: click ≈ 1 s, hover ≈ 0.7 s, type ≈ 0.8 s + 55 ms per character.

/**
 * Smoothly scrolls an inner scroll container (for layouts where the window itself does not scroll).
 * @param {object} h recipe helpers
 * @param {string} container CSS selector of the scrolling element
 * @param {"top" | "bottom" | number} to absolute edge, or pixels to scroll down (negative = up)
 * @param {number} duration milliseconds
 */
async function scrollWithin(h, container, to, duration = 2500) {
  const steps = Math.max(1, Math.round(duration / 40));
  const range = await h.page
    .evaluate(
      ([sel, to]) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const max = el.scrollHeight - el.clientHeight;
        const target =
          to === "top" ? 0 : to === "bottom" ? max : Math.max(0, Math.min(max, el.scrollTop + to));
        return { start: el.scrollTop, target };
      },
      [container, to],
    )
    .catch(() => null);
  if (!range) return;
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const y = range.start + (range.target - range.start) * eased;
    await h.page
      .evaluate(
        ([sel, y]) => {
          const el = document.querySelector(sel);
          if (el) el.scrollTop = y;
        },
        [container, y],
      )
      .catch(() => {});
    await h.sleep(40);
  }
}

export const recipes = {
  // Storm 2.0 ERP (private, run locally with invented demo data):
  // dashboard, product catalog, BOM revision tree, where-used, warehouse stock, Odoo logs, users.
  // Needs: --url of the running app, CRM_USER/CRM_PASSWORD, CRM_REV (BOM revision id), CRM_ITEM (component id).
  "9dot_storm2.0": Object.assign(
    async (h) => {
      const rev = process.env.CRM_REV;
      const item = process.env.CRM_ITEM;
      await h.sleep(1200);
      await h.hover("main a", { nth: 0 });
      await h.hover("main a", { nth: 2 });
      await h.click("aside nav button", { nth: 1 });
      await h.sleep(900);
      await h.goto("/production/catalog");
      await h.sleep(800);
      await h.scroll(900, 2200);
      await h.hover("main img", { nth: 3 });
      await h.goto(`/bom/revisions/${rev}`);
      await h.sleep(1000);
      await h.scroll(700, 2200);
      await h.sleep(600);
      await h.goto(`/items/${item}/where-used`);
      await h.sleep(900);
      await h.scroll(400, 1500);
      await h.goto("/warehouse/stock");
      await h.sleep(1000);
      await h.scroll(600, 1800);
      await h.goto("/odoo/logs");
      await h.sleep(1200);
      await h.goto("/admin/users");
      await h.sleep(1400);
    },
    {
      start: "/dashboard",
      async setup(h) {
        await h.goto("/login");
        await h.type("form input", process.env.CRM_USER ?? "admin");
        await h.type('form input[type="password"]', process.env.CRM_PASSWORD ?? "");
        await h.click('form button[type="submit"]');
        await h.waitFor("aside nav", 8000);
      },
    },
  ),

  // Scooter-sharing booking mock-up: hover the booking buttons, pick a scooter.
  CodingChallenge: async (h) => {
    await h.sleep(1200);
    await h.hover(".nav button", { nth: 0 });
    await h.hover(".nav button", { nth: 1 });
    await h.hover(".nav button", { nth: 2 });
    await h.click(".gino input[type=checkbox]");
    await h.sleep(500);
    await h.click(".mike input[type=checkbox]");
    await h.scroll("bottom", 1800);
    await h.hover(".fede");
    await h.click(".fede input[type=checkbox]");
    await h.scroll("top", 1500);
    await h.hover("#logo");
    await h.sleep(800);
  },

  // Dodo consultancy site: decline the cookie notice, tour services, flip the "about us" carousel.
  dodo: async (h) => {
    await h.sleep(1000);
    await h.click(".cookie-consent-banner button:has-text('Rifiuta')");
    await h.scroll("#services", 2000);
    await h.hover(".mine_btn_brown", { nth: 0 });
    await h.hover(".mine_btn_brown", { nth: 2 });
    await h.scroll("#about_us", 1800);
    await h.click("#about-us-carousel .right-arrow");
    await h.sleep(600);
    await h.click("#about-us-carousel .right-arrow");
    await h.sleep(600);
    await h.scroll("#contacts", 2000);
    await h.sleep(500);
    await h.scroll("top", 1800);
  },

  // Static e-commerce clone: hover the product cards, scroll to the footer and back.
  "html-css-boolando": async (h) => {
    await h.sleep(1200);
    await h.hover("#site_header .list li", { nth: 0 });
    await h.hover("#site_header .list li", { nth: 1 });
    await h.hover("#site_main .card", { nth: 0 });
    await h.hover("#site_main .card", { nth: 1 });
    await h.hover("#site_main .card", { nth: 2 });
    await h.scroll("#site_footer", 2500);
    await h.hover("#site_main .card", { nth: 4 });
    await h.sleep(500);
    await h.scroll("top", 2000);
    await h.sleep(800);
  },

  // Blog article layout: read down through photos, list and table, then back to the headline.
  "html-css-booleaner": async (h) => {
    await h.sleep(1500);
    await h.scroll("#section_2", 2500);
    await h.sleep(800);
    await h.scroll("#section_3", 2500);
    await h.sleep(600);
    await h.scroll("bottom", 2000);
    await h.sleep(500);
    await h.scroll("#section_1", 2200);
    await h.sleep(800);
  },

  // Static WhatsApp Web clone: hover contacts and type a message in the chat bar.
  "html-css-boolzapp": async (h) => {
    await h.sleep(1200);
    await h.hover(".contact", { nth: 0 });
    await h.hover(".contact", { nth: 2 });
    await h.hover(".contact", { nth: 4 });
    await h.hover(".mine_message .text", { nth: 0 });
    await h.hover(".enemy_message .text", { nth: 0 });
    await h.type(".type_msg", "Ci vediamo stasera alle 20?");
    await h.sleep(800);
    await h.type(".search_here", "Michele");
    await h.sleep(1000);
  },

  // Bootstrap school dashboard: open the "new student" offcanvas form, then the FAQ accordion.
  "html-css-bootstrap-dashboard": async (h) => {
    await h.sleep(1000);
    await h.click("button[data-bs-target='#offcanvas']");
    await h.sleep(500);
    await h.type("input[placeholder='Inserisci qui il tuo nome']", "Giulia");
    await h.type("input[placeholder='Inserisci qui il tuo cognome']", "Bianchi");
    await h.sleep(500);
    await h.click("#offcanvas .btn-close");
    await scrollWithin(h, "main", "bottom", 2200);
    await h.click(".accordion-button", { nth: 2 });
    await h.sleep(900);
    await scrollWithin(h, "main", "top", 1800);
    await h.sleep(500);
  },

  // Freelancer one-pager: portfolio grid, about, then filling in the contact form.
  "html-css-bootstrap-freelancer": async (h) => {
    await h.sleep(1200);
    await h.scroll("#portfolio", 1800);
    await h.hover(".my_image", { nth: 0 });
    await h.hover(".my_image", { nth: 2 });
    await h.hover(".my_image", { nth: 4 });
    await h.scroll("#about", 1500);
    await h.scroll("#contact_me", 1500);
    await h.type("#inputEmail", "giulia.bianchi@example.com");
    await h.type("#inputMessage", "Hi! I'd love a quote for a new website.");
    await h.sleep(600);
  },

  // Responsive school landing page: hover lesson and step cards while scrolling down.
  "html-css-resp-wannabe": async (h) => {
    await h.sleep(1200);
    await h.hover(".lessons .card", { nth: 0 });
    await h.hover(".lessons .card", { nth: 1 });
    await h.scroll(".steps", 2000);
    await h.hover(".steps .card", { nth: 0 });
    await h.hover(".steps .card", { nth: 1 });
    await h.hover(".steps .card", { nth: 2 });
    await h.scroll(".why-us", 2000);
    await h.sleep(800);
    await h.scroll("top", 2000);
    await h.sleep(600);
  },

  // Static to-do list layout: hover tasks across sections.
  "html-css-toboolist": async (h) => {
    await h.sleep(1200);
    await h.hover(".button_1");
    await h.hover(".button_2");
    await h.hover("#main_task .task", { nth: 0 });
    await h.hover("#main_today .task", { nth: 0 });
    await h.hover("#main_today .task", { nth: 1 });
    await h.scroll("bottom", 2200);
    await h.hover(".task", { nth: 4 });
    await h.hover(".task", { nth: 5 });
    await h.sleep(500);
    await h.scroll("top", 1800);
    await h.sleep(800);
  },

  // Zoom meeting clone: hover participant tiles, scroll the gallery, hover call controls.
  "html-css-zoom": async (h) => {
    await h.sleep(1200);
    await h.hover(".photo", { nth: 0 });
    await h.hover(".photo", { nth: 3 });
    await h.hover(".photo", { nth: 6 });
    await scrollWithin(h, "#site_main", "bottom", 2500);
    await h.hover(".container_footer .mic");
    await h.hover(".container_footer .video");
    await h.hover(".container_footer .chat");
    await h.hover(".container_footer .close_call");
    await scrollWithin(h, "#site_main", "top", 1800);
    await h.sleep(600);
  },

  // First HTML page: London trip photos, expenses table and to-do lists.
  "html-london-trip": async (h) => {
    await h.sleep(1500);
    await h.scroll(600, 2500);
    await h.sleep(600);
    await h.scroll("table", 2000);
    await h.hover("tbody tr", { nth: 1 });
    await h.scroll("bottom", 2500);
    await h.sleep(800);
    await h.scroll("top", 2000);
  },

  // Discord landing clone: hover the nav and CTAs, scroll through every section.
  "htmlcss-discord": async (h) => {
    await h.sleep(1000);
    await h.hover("#site_header .links li", { nth: 0 });
    await h.hover("#site_header .links li", { nth: 2 });
    await h.hover("#site_header .button_1");
    await h.hover("#section1 .button_1");
    await h.scroll("#section2", 1800);
    await h.scroll("#section4", 1800);
    await h.scroll("#section5", 1500);
    await h.hover("#section5 .button_blue");
    await h.scroll("bottom", 1500);
    await h.scroll("top", 2000);
  },

  // Dropbox landing clone: toggle the billing switch, hover the plans, scroll the page.
  "htmlcss-dropbox": async (h) => {
    await h.sleep(1000);
    await h.hover("#site_header li", { nth: 1 });
    await h.hover("#jumbo .button");
    await h.scroll("#business", 2000);
    await h.click("#business input[type=checkbox]", { nth: 1 });
    await h.hover("#business .card_33", { nth: 0 });
    await h.hover("#business .card_33", { nth: 1 });
    await h.scroll("#keep_in_touch", 2000);
    await h.scroll("bottom", 1800);
    await h.scroll("top", 2000);
  },

  // Responsive SaaS landing: hover the menu, then demo, planning, testimonial and benefits.
  "htmlcss-responsive-layout": async (h) => {
    await h.sleep(1000);
    await h.hover(".big_menu a", { nth: 0 });
    await h.hover(".big_menu a", { nth: 2 });
    await h.hover(".big_menu .btn_white");
    await h.hover("#demo .blue_btn");
    await h.scroll("#planning", 1800);
    await h.scroll("#testimonial", 1500);
    await h.scroll("#benefits", 1500);
    await h.hover(".card_benefits", { nth: 0 });
    await h.hover(".card_benefits", { nth: 1 });
    await h.scroll("#get_started", 1500);
    await h.scroll("top", 1800);
  },

  // Discord page skeleton (layout structure only): scroll through the blocks.
  "htmlcss-struttura-discord": async (h) => {
    await h.sleep(1500);
    await h.hover("#section1 .box");
    await h.scroll("#section2", 2000);
    await h.hover("#section2 .inside_box1");
    await h.scroll("#section4", 2000);
    await h.scroll("bottom", 2000);
    await h.sleep(600);
    await h.scroll("top", 2200);
  },

  // Advent calendar generated with JS: scroll to the 24 doors, hover a few, reach day 25.
  "js-advent-calendar": async (h) => {
    await h.sleep(1200);
    await h.scroll("#calendar", 2000);
    await h.hover(".day", { nth: 0 });
    await h.hover(".day", { nth: 5 });
    await h.hover(".day", { nth: 11 });
    await h.hover(".day", { nth: 18 });
    await h.scroll(".day-25", 1800);
    await h.hover(".day-25");
    await h.sleep(800);
    await h.scroll("top", 2000);
  },

  // Vertical image carousel: step forward through the slides and back once.
  "js-array-carousel": async (h) => {
    await h.sleep(1200);
    await h.click(".next");
    await h.sleep(700);
    await h.click(".next");
    await h.sleep(700);
    await h.click(".next");
    await h.sleep(700);
    await h.click(".next");
    await h.sleep(700);
    await h.click(".prev");
    await h.sleep(700);
    await h.click(".prev");
    await h.sleep(1000);
  },

  // Train ticket calculator: fill name, distance and age, buy, read the ticket.
  "js-biglietto-treno-form": async (h) => {
    await h.sleep(1000);
    await h.type(".full_name", "Giulia Bianchi");
    await h.type(".kilometers", "320");
    await h.type(".age", "17");
    await h.click(".submit_form");
    await h.scroll("bottom", 1800);
    await h.hover(".result_final_price");
    await h.sleep(2200);
  },

  // Minesweeper grid: choose a level, start, uncover some cells.
  "js-campominato-grid": async (h) => {
    await h.sleep(1000);
    await h.select("#difficulty", "easy");
    await h.click("#start_button");
    await h.sleep(500);
    for (const nth of [8, 16, 24, 30, 40]) {
      await h.click(".square", { nth });
    }
    await h.hover(".score");
    await h.sleep(1200);
  },

  // FizzBuzz board (Saw theme): scroll the generated grid and hover the special pieces.
  "js-fizzbuzz": async (h) => {
    await h.sleep(1500);
    await h.hover(".style_3", { nth: 0 });
    await h.hover(".style_5", { nth: 0 });
    await h.hover(".style_5_3", { nth: 0 });
    await scrollWithin(h, ".scroll", 700, 2500);
    await h.hover(".style_5_3", { nth: 3 });
    await scrollWithin(h, ".scroll", "bottom", 2000);
    await h.sleep(500);
    await scrollWithin(h, ".scroll", "top", 2000);
    await h.sleep(500);
  },

  // Email check: try an unknown address, then a registered one.
  "js-mail-dadi": async (h) => {
    await h.sleep(1000);
    await h.type("#email", "mario.rossi@gmail.com");
    await h.click("#check_me");
    await h.sleep(900);
    await h.type("#email", "pippo@gmail.com");
    await h.click("#check_me");
    await h.hover(".result");
    await h.sleep(2000);
  },

  // Team cards rendered from a JS array: hover each member.
  "js-our-team": async (h) => {
    await h.sleep(1200);
    await h.hover(".card", { nth: 0 });
    await h.hover(".card", { nth: 1 });
    await h.hover(".card", { nth: 2 });
    await h.scroll("bottom", 2000);
    await h.hover(".card", { nth: 3 });
    await h.hover(".card", { nth: 4 });
    await h.hover(".card", { nth: 5 });
    await h.sleep(500);
    await h.scroll("top", 2000);
    await h.sleep(600);
  },

  // E-learning landing page: type in the course search, tour categories, teachers and reviews.
  "landing-page-service": async (h) => {
    await h.sleep(1000);
    await h.type("#learn_something input[type=text]", "web development");
    await h.sleep(400);
    await h.scroll("#popular_categories", 1800);
    await h.hover("#popular_categories .card", { nth: 0 });
    await h.hover("#popular_categories .card", { nth: 2 });
    await h.scroll("#explore", 1500);
    await h.scroll("#reviews", 1500);
    await h.scroll("#teachers", 1500);
    await h.scroll("top", 2000);
  },

  // Vue space-agency landing: scroll through skills, works, team and blog sections.
  "proj-html-vuejs": async (h) => {
    await h.sleep(1200);
    await h.scroll(".slogan", 1800);
    await h.scroll(".animation_love", 1500);
    await h.hover(".card_love", { nth: 0 });
    await h.hover(".card_love", { nth: 1 });
    await h.scroll(".our_works", 1500);
    await h.scroll(".members", 1500);
    await h.scroll(".tips", 1500);
    await h.scroll("top", 2200);
  },

  // Vue e-commerce with json-server data: hover products, open a product modal, close it.
  "vite-boolando": async (h) => {
    await h.waitFor("#site_main .card", 4000);
    await h.sleep(800);
    await h.hover("#site_main .card", { nth: 0 });
    await h.hover("#site_main .card", { nth: 1 });
    await h.click("#site_main .card .info", { nth: 1 });
    await h.sleep(1500);
    await h.click(".modal-overlay .close button");
    await h.scroll("bottom", 2000);
    await h.click("#site_main .card .info", { nth: 4 });
    await h.sleep(1200);
    await h.click(".modal-overlay .close button");
    await h.scroll("top", 1500);
  },

  // Netflix-style search UI (no TMDB key in this build): show header and footer only, no search.
  // Storm 2.0 roadmap Gantt (React + Tailwind): hover the tilting phase icons, open a phase,
  // tick and skip technical subtasks, then open another phase.
  "gantt_storm2.0": async (h) => {
    await h.sleep(1200);
    await h.hover(".custom-scrollbar > div", { nth: 0 });
    await h.hover(".custom-scrollbar > div", { nth: 1 });
    await h.hover(".custom-scrollbar > div", { nth: 2 });
    await h.click(".custom-scrollbar > div", { nth: 1 });
    await h.sleep(700);
    await h.click(".space-y-2 > div[class*='rounded-xl']", { nth: 0 });
    await h.click(".space-y-2 > div[class*='rounded-xl']", { nth: 1 });
    await h.click(".space-y-2 > div[class*='rounded-xl']", { nth: 1 });
    await h.sleep(600);
    await h.click(".custom-scrollbar > div", { nth: 3 });
    await h.sleep(900);
    await h.scroll("bottom", 2000);
    await h.sleep(600);
    await h.scroll("top", 1500);
    await h.sleep(500);
  },

  // Search movies and series on TMDB (needs VITE_TMDB_KEY at build time), hover a few posters.
  "vite-boolflix": async (h) => {
    await h.sleep(1000);
    await h.type("#header .bar", "batman", { enter: true });
    await h.waitFor("main .card", 6000);
    await h.sleep(1200);
    await h.hover("main .card", { nth: 0 });
    await h.hover("main .card", { nth: 2 });
    await h.hover("main .card", { nth: 4 });
    await h.scroll(700, 2000);
    await h.hover("main .card", { nth: 9 });
    await h.scroll("top", 1500);
    await h.sleep(600);
  },

  // First Vite + Vue component: hover the rendered title and the component card.
  "vite-hello-world": async (h) => {
    await h.sleep(2000);
    await h.hover(".title");
    await h.sleep(1500);
    await h.hover(".test p");
    await h.hover(".test img");
    await h.sleep(1500);
    await h.scroll("bottom", 1500);
    await h.scroll("top", 1500);
    await h.sleep(1000);
  },

  // Vue WhatsApp clone: open a chat, send a message, get the auto reply, filter contacts.
  "vue-boolzapp": async (h) => {
    await h.sleep(800);
    await h.click(".contact:has-text('Fabio')");
    await h.sleep(500);
    await h.type(".type_msg", "Allora ci vediamo domani sera?", { enter: true });
    await h.sleep(2000);
    await h.type(".search_here", "Ale");
    await h.sleep(600);
    await h.click(".contact:has-text('Alessandro L.')");
    await h.sleep(1200);
  },

  // Live currency converter: type an amount, wait for the 30-day chart to fill, hover it.
  "vue-currency-converter": async (h) => {
    await h.sleep(1000);
    await h.type(":nth-match(input[type=number], 1)", "250");
    await h.sleep(800);
    await h.scroll(".chart-container", 1500);
    // The chart is re-keyed once all 30 daily rates arrive: wait until its x-axis shows the dates.
    await h.page
      .waitForFunction(
        () => document.querySelectorAll(".apexcharts-xaxis-label").length >= 10,
        null,
        {
          timeout: 8000,
        },
      )
      .catch(() => {});
    await h.sleep(800);
    await h.hover(".apexcharts-inner");
    await h.sleep(1200);
    await h.scroll("top", 1200);
    await h.sleep(600);
  },

  // Ten random emails fetched with axios: wait for the list, hover a few rows.
  "vue-email-list": async (h) => {
    await h.waitFor("#app li", 5000);
    await h.sleep(1200);
    await h.hover("#app li", { nth: 0 });
    await h.hover("#app li", { nth: 3 });
    await h.hover("#app li", { nth: 6 });
    await h.hover("#app li", { nth: 9 });
    await h.scroll("bottom", 1500);
    await h.sleep(800);
    await h.scroll("top", 1500);
    await h.sleep(1000);
  },

  // Pokédex on PokeAPI: look up Pikachu and Charizard, catch both, inspect from the collection.
  "vue-pokedex": async (h) => {
    await h.sleep(800);
    await h.type(".search-bar", "pikachu", { enter: true });
    await h.waitFor(".poke-img img", 5000);
    await h.sleep(1200);
    await h.click(".search-button");
    await h.type(".search-bar", "charizard", { enter: true });
    await h.sleep(1600);
    await h.click(".search-button");
    await h.click(".poke-captured li img", { nth: 0 });
    await h.click(".context-menu li:has-text('Inspect')");
    await h.sleep(1200);
  },

  // Vue image slider: step through slides with the arrows (autoplay pauses on hover).
  "vue-slider": async (h) => {
    await h.sleep(1500);
    await h.click(".thumbs .next");
    await h.sleep(900);
    await h.click(".thumbs .next");
    await h.sleep(900);
    await h.click(".thumbs .next");
    await h.sleep(900);
    await h.click(".thumbs .prev");
    await h.sleep(900);
    await h.hover(".item .text");
    await h.sleep(1500);
  },

  // Vue to-do list: add three tasks, mark one as done.
  "vue-todolist": async (h) => {
    await h.sleep(800);
    await h.type(".input_text", "Buy groceries for the weekend", { enter: true });
    await h.type(".input_text", "Call the dentist at 10am", { enter: true });
    await h.type(".input_text", "Prepare slides for Monday", { enter: true });
    await h.sleep(400);
    await h.click("#main_task li span", { nth: 1 });
    await h.sleep(1200);
  },

  // Wedding planner landing: services, photo gallery, testimonials, then the enquiry form.
  wedding_salon: async (h) => {
    await h.sleep(1000);
    await h.scroll("#services", 1600);
    await h.hover("#services .card", { nth: 0 });
    await h.hover("#services .card", { nth: 2 });
    await h.scroll("#gallery", 1500);
    await h.hover(".hover-zoom", { nth: 1 });
    await h.scroll("#testimonials", 1300);
    await h.scroll("#contact", 1300);
    await h.type("#name", "Giulia e Marco");
    await h.type("#details", "Matrimonio a giugno, 120 ospiti.");
    await h.sleep(600);
  },

  // ---- Plain PHP exercises, served with PHP's built-in server (php: true) ----

  // Censor a word in a paragraph with a GET form and str_replace.
  "php-badwords": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.type('input[name="paragraph"]', "Debugging at night is fun until the bug wins again");
      await h.type('input[name="censored"]', "bug");
      await h.click('button[type="submit"]');
      await h.sleep(1500);
      await h.scroll("bottom", 1500);
      await h.sleep(1200);
    },
    { php: true },
  ),

  // Vue front fetching a JSON "API" written in PHP: browse the album cards.
  "php-dischi-json": Object.assign(
    async (h) => {
      await h.sleep(1500);
      for (let i = 0; i < 6; i++) await h.hover("#app img, .card", { nth: i });
      await h.scroll("bottom", 2500);
      await h.sleep(600);
      await h.scroll("top", 1500);
      await h.sleep(800);
    },
    { php: true },
  ),

  // Hotel table rendered from a PHP array, with a "parking only" filter.
  "php-hotel": Object.assign(
    async (h) => {
      await h.sleep(1200);
      await h.hover("table tr", { nth: 2 });
      await h.hover("table tr", { nth: 4 });
      await h.click('button[name="park"]');
      await h.sleep(1500);
      await h.hover("table tr", { nth: 1 });
      await h.scroll("bottom", 1500);
      await h.sleep(1000);
    },
    { php: true },
  ),

  // Multi-page PHP site with shared layouts: subscribe to the newsletter, then visit the other pages.
  "php-iscrizione-newsletter": Object.assign(
    async (h) => {
      await h.sleep(1000);
      await h.type("#name", "Giulia Rossi");
      await h.type("#email", "giulia.rossi@example.com");
      await h.click('button[type="submit"]');
      await h.sleep(1800);
      await h.goto("/about.php");
      await h.scroll("bottom", 1800);
      await h.goto("/contacts.php");
      await h.sleep(1500);
    },
    { php: true },
  ),

  // OOP in PHP: Movie / TVShow / Genre classes rendered as a catalog.
  "php-oop-1": Object.assign(
    async (h) => {
      await h.sleep(1200);
      for (let i = 0; i < 4; i++) await h.hover(".card, li, tr", { nth: i * 2 });
      await h.scroll("bottom", 3000);
      await h.sleep(800);
      await h.scroll("top", 2000);
      await h.sleep(800);
    },
    { php: true },
  ),

  // Small PHP snacks: form validation on name, email and age, then the second snack.
  "php-snacks-b1": Object.assign(
    async (h) => {
      await h.sleep(900);
      await h.type('input[name="name"]', "Simone");
      await h.type('input[name="mail"]', "simone@example.com");
      await h.type('input[name="age"]', "32");
      await h.click('button[type="submit"]');
      await h.sleep(1800);
      await h.goto("/snack-2/index.php");
      await h.sleep(1500);
      await h.scroll("bottom", 1500);
      await h.sleep(800);
    },
    { php: true, start: "/snack-1/index.php" },
  ),
};
