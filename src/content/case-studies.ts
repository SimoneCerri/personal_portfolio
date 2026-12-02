// Long-form case studies for selected projects (rendered on /projects/[slug]).
// Private company work: architecture and decisions only, never source code or real data.

export type CaseStudy = {
  summary: string;
  role: string;
  context: string[];
  architecture: {
    /** Columns of the diagram, left to right. */
    columns: { title: string; nodes: { name: string; detail: string }[] }[];
    /** Connections shown between columns. */
    flows: string[];
  };
  sections: { title: string; points: string[] }[];
  status: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  "9dot_storm2.0": {
    summary:
      "Rebuilding the ERP of an electronics manufacturer: from a 2007 PHP/MySQL platform to Storm 2.0, a Laravel 11 + React system with a live bridge to Odoo.",
    role: "Full stack developer on the rebuild; project manager for 6 months on the wider platform.",
    context: [
      "The company ran production, warehouse and after-sales on Storm 1.0, an in-house platform written in 2007. It worked, but every change was risky: business rules lived in large PHP files, queries were slow on high-volume tables and products were kept in sync with the online shop by hand.",
      "Storm 2.0 keeps the domain the team knows (bills of materials, PCB designs, serial-numbered units, warehouse stock, returns) and rebuilds it on a modern stack, migrating years of data without stopping the factory.",
      "Scale: 100+ finished products and thousands of items behind them (electronic components, PCBs, mechanical parts), used every day by warehouse, laboratory, production and administration.",
    ],
    architecture: {
      columns: [
        {
          title: "legacy",
          nodes: [
            { name: "Storm 1.0", detail: "PHP + MySQL, 2007" },
            { name: "Legacy database", detail: "products, BOMs, units, RMAs" },
          ],
        },
        {
          title: "migration",
          nodes: [
            { name: "ETL engine", detail: "idempotent Artisan commands" },
            { name: "Clean-up rules", detail: "dedupe, normalise codes, link relations" },
          ],
        },
        {
          title: "storm 2.0",
          nodes: [
            { name: "Laravel 11 domain", detail: "BOM revisions, where-used, stock, units" },
            { name: "Inertia + React UI", detail: "Tailwind design tokens, i18n" },
            { name: "MySQL + Redis", detail: "relational integrity, cached lookups" },
            { name: "Queues + Supervisor", detail: "background sync daemons" },
            { name: "RBAC", detail: "Spatie roles and permissions per department" },
          ],
        },
        {
          title: "external",
          nodes: [
            { name: "Odoo", detail: "e-commerce and accounting" },
            { name: "Bridge + logs", detail: "JSON-RPC / XML-RPC, diagnostics page" },
          ],
        },
      ],
      flows: [
        "legacy database → ETL engine → Storm 2.0 (re-runnable, no duplicates)",
        "Storm 2.0 ⇄ Odoo: 3–4 sync jobs scheduled overnight on working days, plus real-time sync for the data that can't wait",
        "every sync call logged with status, model and method for the diagnostics page",
      ],
    },
    sections: [
      {
        title: "what I built",
        points: [
          "Refactored core PHP logic and optimised high-volume MySQL queries on the existing platform while the rebuild started.",
          "Idempotent ETL pipeline: each run can be repeated safely, cleaning and linking legacy records instead of duplicating them.",
          "ERP ⇄ Odoo synchronisation: 3–4 jobs scheduled overnight on working days plus real-time updates where needed, with product auto-discovery and direct-ID serial-number tracking, replacing manual data entry and fragile string matching.",
          "Storm 2.0 modules: BOM management with revisions and change highlighting, where-used lookup, product catalog, warehouse stock and mass inventory updates with CSV export, label printing.",
          "Role-based access with Spatie Permission, user activation and a password-policy page for administrators.",
        ],
      },
      {
        title: "decisions",
        points: [
          "Hybrid monolith with Inertia: one Laravel codebase serving React pages, no separate REST layer to maintain for internal screens.",
          "Migrations designed to be re-run: the ETL can be executed again after every legacy change until the switch-over day.",
          "Sync as background jobs with Supervisor, so the UI never waits for Odoo and failures are retried and logged.",
          "Strict backwards compatibility while both systems run side by side.",
        ],
      },
      {
        title: "hardest problem",
        points: [
          "Making a complex system usable by everyone, including new colleagues with no training: every screen is designed so the next step is obvious, backed by written documentation for each workflow.",
          "Access shaped around each role with Spatie Permission: some pages are hidden, some are read-only, and only the right roles can change data.",
        ],
      },
      {
        title: "impact",
        points: [
          "Much less manual work and faster workflows across warehouse, laboratory, production and administration.",
          "Faster and more secure from page load to database queries than the 15-year-old PHP system it replaces.",
          "Product data flows to Odoo automatically instead of being copied by hand.",
        ],
      },
      {
        title: "how we worked",
        points: [
          "Requirements gathered with production, warehouse and administration, then planned on a Gantt roadmap (see the Storm 2.0 Gantt project).",
          "Six months as project manager: milestones, cross-team commitments and coordination of external partners delivering third-party work.",
        ],
      },
    ],
    status:
      "Work in progress: core modules are in use in development; some areas (for example the BOM revision diff view) are still being built.",
  },
};
