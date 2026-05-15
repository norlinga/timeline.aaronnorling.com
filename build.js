#!/usr/bin/env node
/**
 * Reads timeline.csv + src/template.html, writes build/index.html.
 * CSS is built separately by `tailwindcss` (see package.json scripts).
 */

const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

const ROOT = __dirname;
const CSV_PATH = path.join(ROOT, "timeline.csv");
const TEMPLATE_PATH = path.join(ROOT, "src", "template.html");
const BUILD_DIR = path.join(ROOT, "build");
const OUT_PATH = path.join(BUILD_DIR, "index.html");

const TITLE = "NCOS Y1C3 Timeline Project - Aaron Norling";

// Heroicons "calendar-days" (outline). Inlined so the site has zero runtime deps.
const CALENDAR_ICON = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-5 w-5"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>`;

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderItem(row, index, total) {
  const event = escapeHtml(row.Event);
  const date = escapeHtml(row["Approximate Date(s)"]);
  const notes = escapeHtml(row.Notes);

  // Alternate sides on md+: even index → start, odd → end. On mobile (timeline-compact)
  // every entry naturally collapses to the right of the icon.
  const onStart = index % 2 === 0;
  const contentSide = onStart ? "timeline-start md:text-end" : "timeline-end";
  const sideMargin = onStart ? "md:mr-6" : "md:ml-6";

  const topHr = index === 0 ? "" : "<hr />";
  const bottomHr = index === total - 1 ? "" : "<hr />";

  return `        <li>
          ${topHr}
          <div class="timeline-middle text-stone-700">
            ${CALENDAR_ICON}
          </div>
          <div class="${contentSide} mb-10 ${sideMargin} rounded-lg bg-stone-100 px-6 py-5 shadow-sm">
            <time class="font-mono text-sm uppercase tracking-wide text-stone-600 md:text-base">${date}</time>
            <h2 class="mt-1 text-xl font-semibold text-stone-900 md:text-2xl">${event}</h2>
            <p class="mt-2 text-base leading-relaxed text-stone-700 md:text-lg">${notes}</p>
          </div>
          ${bottomHr}
        </li>`;
}

function build() {
  const csvRaw = fs.readFileSync(CSV_PATH, "utf8");
  const rows = parse(csvRaw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const items = rows.map((row, i) => renderItem(row, i, rows.length)).join("\n");
  const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
  const html = template
    .replace(/\{\{TITLE\}\}/g, escapeHtml(TITLE))
    .replace(/\{\{ITEMS\}\}/g, items)
    .replace(/\{\{COUNT\}\}/g, String(rows.length))
    .replace(/\{\{BUILD_DATE\}\}/g, new Date().toISOString().slice(0, 10));

  fs.mkdirSync(BUILD_DIR, { recursive: true });
  fs.writeFileSync(OUT_PATH, html);
  console.log(`wrote ${path.relative(ROOT, OUT_PATH)} (${rows.length} entries)`);
}

function watch() {
  build();
  const watched = [CSV_PATH, TEMPLATE_PATH, __filename];
  console.log("watching:", watched.map((p) => path.relative(ROOT, p)).join(", "));
  let timer = null;
  for (const file of watched) {
    fs.watch(file, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          build();
        } catch (err) {
          console.error("build failed:", err.message);
        }
      }, 50);
    });
  }
}

if (process.argv.includes("--watch")) {
  watch();
} else {
  build();
}
