import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import { chromium, type BrowserContext, type Page } from "@playwright/test";
import { scanAccessibility } from "./axe.ts";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import sharp from "sharp";
import { allRoutes, figmaRoutes, viewports } from "../lib/routes.ts";
import { origin } from "../lib/site.ts";

const phases = [
  "Global layout",
  "Header and navigation",
  "Hero composition",
  "Typography",
  "Colors",
  "Images",
  "Cards and grids",
  "Buttons and links",
  "Forms",
  "Mobile responsiveness",
  "Tablet responsiveness",
  "Desktop responsiveness",
  "SEO and accessibility",
  "Performance and stability",
  "Complete visual regression",
];
const references: Record<string, Record<string, [number, number]>> = {
  home: {
    hero: [0, 920],
    "trip-planner": [920, 800],
    about: [1720, 1021],
    destinations: [2741, 1190],
    trips: [3931, 1021],
    guides: [4952, 720],
    "guest-stories": [5672, 1028],
    "plan-your-trip": [6700, 948],
    footer: [7648, 571],
  },
  trip: {
    hero: [0, 760],
    "trip-navigation": [760, 89],
    overview: [849, 700],
    "trip-highlights": [1549, 304],
    itinerary: [1853, 2265],
    inclusions: [4118, 908],
    "plan-your-trip": [5026, 589],
    reviews: [5615, 974],
    trips: [6589, 948],
    faq: [7537, 1002],
    footer: [8539, 571],
  },
  trips: {
    hero: [0, 580],
    "trip-catalog": [580, 2925],
    "when-to-go": [3505, 800],
    "plan-your-trip": [4305, 629],
    footer: [4934, 571],
  },
  inquiry: {
    hero: [0, 500],
    inquiry: [500, 1271],
    "what-happens-next": [1771, 351],
    footer: [2122, 571],
  },
  about: {
    hero: [0, 560],
    "our-story": [560, 680],
    "why-trust-us": [1240, 608],
    leadership: [1848, 492],
    guides: [2340, 604],
    memberships: [2944, 88],
    "plan-your-trip": [3032, 657],
    footer: [3689, 571],
  },
  reviews: {
    hero: [0, 520],
    "review-summary": [520, 346],
    reviews: [866, 2004],
    "plan-your-trip": [2870, 589],
    footer: [3459, 571],
  },
  destinations: {
    hero: [0, 520],
    destinations: [520, 1881],
    "plan-your-trip": [2401, 589],
    footer: [2990, 571],
  },
  serengeti: {
    hero: [0, 720],
    "destination-facts": [720, 136],
    overview: [856, 668],
    "trip-highlights": [1524, 290],
    migration: [1814, 698],
    wildlife: [2512, 552],
    "trips-here": [3064, 892],
    faq: [3956, 542],
    "plan-your-trip": [4498, 593],
    footer: [5091, 571],
  },
};
const arg = (name: string) =>
  process.argv
    .find((x) => x.startsWith("--" + name + "="))
    ?.split("=")
    .slice(1)
    .join("=");
const rounds = Number(arg("rounds") ?? 1);
const startRound = Number(arg("start-round") ?? 1);
if (
  !Number.isInteger(rounds) ||
  rounds < 1 ||
  startRound < 1 ||
  startRound + rounds - 1 > 15
)
  throw Error("Choose a valid round range from 1 to 15.");
const routes = arg("routes")?.split(",") || allRoutes;
const filterWidths = arg("widths")?.split(",").map(Number);
const cwd = fileURLToPath(new URL("..", import.meta.url));
const reports = join(cwd, "artifacts/reports");
const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3173";
const refs =
  process.env.FIGMA_REFERENCE_DIR || join(cwd, "artifacts/references");
const runName = arg("run") || "latest";
if (!/^[a-z0-9-]+$/i.test(runName))
  throw Error("Run names use letters, numbers and hyphens.");
const scopes = process.argv.includes("--sections-only");
const fullAudit = rounds === 1 && startRound === 1;
const fileRoot = join(cwd, "artifacts/screenshots", runName);

type Viewport = (typeof viewports)[number];
type VisualDiff = {
  section: string;
  reference: string;
  implementation: string;
  diff: string;
  percent: number;
  referenceHeight: number;
  actualHeight: number;
};
type LinkCheck = {
  tag: string;
  type: string;
  text: string;
  name: string;
  href: string | null;
  enabled: boolean;
  inViewport: boolean;
  hasAction: boolean;
  actionStatus?: string;
};
type SectionBounds = { name: string; y: number; height: number };
const webPath = (value: string) =>
  relative(reports, value).replaceAll("\\", "/");
const slug = (s: string) =>
  s
    .replace(/^\//, "")
    .replaceAll("/", "-")
    .replace(/[^a-z0-9-]/gi, "-") || "home";

async function ready(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.querySelectorAll("img").forEach((img) => {
      img.loading = "eager";
    });
    await Promise.race([
      Promise.all(
        [...document.images]
          .filter((img) => img.offsetWidth > 0)
          .map((img) => img.decode().catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 12000)),
    ]);
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
}

async function difference(
  implementation: Buffer,
  reference: Buffer,
  o: SectionBounds,
  r: [number, number],
  dir: string,
): Promise<VisualDiff> {
  const left = join(dir, o.name + "-figma.png"),
    right = join(dir, o.name + "-web.png"),
    diff = join(dir, o.name + "-diff.png");
  const height = Math.max(o.height, r[1]);
  const prepared = await Promise.all([
    sharp(reference)
      .extract({ left: 0, top: r[0], width: 1440, height: r[1] })
      .ensureAlpha()
      .extend({
        top: 0,
        bottom: height - r[1],
        left: 0,
        right: 0,
        background: "#fff",
      })
      .png()
      .toBuffer(),
    sharp(implementation)
      .extract({ left: 0, top: o.y, width: 1440, height: o.height })
      .ensureAlpha()
      .extend({
        top: 0,
        bottom: height - o.height,
        left: 0,
        right: 0,
        background: "#fff",
      })
      .png()
      .toBuffer(),
  ]);
  const [a, b] = prepared.map((buf) => PNG.sync.read(buf));
  const delta = new PNG({ width: 1440, height });
  const count = pixelmatch(a.data, b.data, delta.data, 1440, height, {
    threshold: 0.15,
  });
  await Promise.all([
    writeFile(left, prepared[0]),
    writeFile(right, prepared[1]),
    writeFile(diff, PNG.sync.write(delta)),
  ]);
  return {
    section: o.name,
    reference: webPath(left),
    implementation: webPath(right),
    diff: webPath(diff),
    percent: Number(((100 * count) / (1440 * height)).toFixed(2)),
    referenceHeight: r[1],
    actualHeight: o.height,
  };
}

const linkChecks = new Map<string, Promise<number>>();
const requestStatus = (url: string) => {
  const cached = linkChecks.get(url);
  if (cached) return cached;
  const status = fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(10000),
  })
    .then((result) => {
      void result.body?.cancel();
      return result.status;
    })
    .catch(() => 0);
  linkChecks.set(url, status);
  return status;
};
async function inventory(page: Page): Promise<LinkCheck[]> {
  return await page
    .locator("a,button,input,textarea,select,summary")
    .evaluateAll((elements) =>
      elements
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return (
            box.width > 1 &&
            box.height > 1 &&
            getComputedStyle(el).visibility !== "hidden" &&
            !el.closest('[aria-hidden="true"]')
          );
        })
        .map((el) => {
          const rect = el.getBoundingClientRect();
          const href = el.getAttribute("href");
          const control = el as HTMLInputElement;
          const name =
            el.getAttribute("aria-label") ||
            Array.from(control.labels || [])
              .map((x) => x.textContent?.trim())
              .join(" ") ||
            el.textContent?.trim() ||
            "";
          return {
            tag: el.tagName.toLowerCase(),
            type: el.getAttribute("type") || el.tagName.toLowerCase(),
            text: el.textContent?.trim().slice(0, 150) || "",
            name: name.slice(0, 150),
            href,
            enabled: !el.matches(":disabled"),
            inViewport:
              rect.width <= innerWidth &&
              rect.left >= -1 &&
              rect.right <= innerWidth + 1,
            hasAction: el.tagName !== "A" || Boolean(href && href !== "#"),
          };
        }),
    );
}

async function inspect(
  context: BrowserContext,
  path: string,
  viewport: Viewport,
  round: number,
  target?: Set<string>,
) {
  const page = await context.newPage();
  await page.setViewportSize(viewport);
  const consoleErrors: string[] = [],
    network: string[] = [],
    errors: string[] = [];
  const shots: string[] = [],
    diffs: VisualDiff[] = [],
    states: string[] = [];
  let axe: { id: string; targets: string[] }[] = [];
  const dir = join(
    fileRoot,
    "round-" + String(round).padStart(2, "0"),
    slug(path),
  );
  await mkdir(dir, { recursive: true });
  const stem = viewport.width + "x" + viewport.height;
  const includeSections =
    ((fullAudit || round === 15) && [390, 1440].includes(viewport.width)) ||
    Boolean(target);
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error")
      consoleErrors.push(message.text().slice(0, 350));
  });
  page.on("requestfailed", (request) => {
    if (request.failure()?.errorText !== "net::ERR_ABORTED")
      network.push(request.url() + " " + request.failure()?.errorText);
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      network.push(response.status() + " " + response.url());
  });
  try {
    const response = await page.goto(base + path, {
      waitUntil: "load",
      timeout: 30000,
    });
    if (response?.status() !== 200)
      errors.push("Navigation HTTP status " + response?.status());
    await ready(page);
    const measured = await page.evaluate(() => {
      const headings = [
        ...document.querySelectorAll("main h1, main h2, main h3"),
      ].map((el) => ({
        level: Number(el.tagName.slice(1)),
        text: el.textContent?.trim() || "",
      }));
      const sections = [
        ...document.querySelectorAll<HTMLElement>("[data-section]"),
      ].map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          name: el.dataset.section || "section",
          y: Math.max(0, Math.round(rect.top + scrollY)),
          height: Math.max(1, Math.floor(rect.height)),
        };
      });
      const navigation = performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming | undefined;
      const transfer = performance
        .getEntriesByType("resource")
        .reduce(
          (bytes, entry) =>
            bytes + (entry as PerformanceResourceTiming).transferSize,
          0,
        );
      return {
        width: document.documentElement.scrollWidth,
        headings,
        sections,
        title: document.title,
        description:
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute("content") || "",
        canonical:
          document
            .querySelector('link[rel="canonical"]')
            ?.getAttribute("href") || "",
        missingImages: [...document.images]
          .filter((img) => img.offsetWidth > 0 && !img.naturalWidth)
          .map((img) => img.currentSrc || img.src),
        imageCount: document.images.length,
        forms: document.forms.length,
        transferBytes: transfer,
        domContentLoadedMs: navigation?.domContentLoadedEventEnd,
      };
    });
    if (measured.width > viewport.width + 1)
      errors.push(
        "Horizontal overflow of " + (measured.width - viewport.width) + "px",
      );
    if (
      !measured.title ||
      !measured.description ||
      !measured.canonical ||
      new URL(measured.canonical, origin).href !== origin + path
    )
      errors.push("Missing canonical, title or description");
    if (measured.headings.filter((h) => h.level === 1).length !== 1)
      errors.push("Expected a single H1");
    if (
      measured.headings.some(
        (h, i) => i > 0 && h.level > measured.headings[i - 1].level + 1,
      )
    )
      errors.push("Skipped heading level");
    if (measured.missingImages.length)
      errors.push("Missing images: " + measured.missingImages.join(", "));
    const links = await inventory(page);
    const broken: string[] = [];
    const localHashes = new Set(
      await page.locator("[id]").evaluateAll((els) => els.map((el) => el.id)),
    );
    await Promise.all(
      links.map(async (link) => {
        const href = link.href;
        if (!link.hasAction) {
          broken.push(link.name || link.tag);
          return;
        }
        if (!href) {
          link.actionStatus = "See Playwright interaction tests";
          return;
        }
        const url = new URL(href, base + path);
        if (url.origin === base) {
          const status =
            url.pathname === path && !url.search
              ? 200
              : await requestStatus(url.origin + url.pathname + url.search);
          if (
            status < 200 ||
            status >= 400 ||
            (url.pathname === path &&
              url.hash &&
              !localHashes.has(decodeURIComponent(url.hash.slice(1))))
          )
            broken.push(href);
          link.actionStatus = "HTTP " + status;
        } else {
          link.actionStatus =
            url.protocol === "https:" ||
            url.protocol === "mailto:" ||
            url.protocol === "tel:"
              ? "External destination recorded"
              : "Unsupported protocol";
          if (link.actionStatus === "Unsupported protocol") broken.push(href);
        }
      }),
    );
    if (broken.length)
      errors.push("Broken links: " + [...new Set(broken)].join(", "));
    const actual = await page.screenshot({
      path: join(dir, stem + "-full.png"),
      fullPage: true,
      animations: "disabled",
      timeout: 30000,
    });
    shots.push(webPath(join(dir, stem + "-full.png")));
    if (!scopes) {
      const name = join(dir, stem + "-viewport.png");
      await page.screenshot({ path: name, animations: "disabled" });
      shots.push(webPath(name));
    }
    if (includeSections) {
      const reference = figmaRoutes.find(
        (item) => item.route === path,
      )?.reference;
      const source =
        reference &&
        viewport.width === 1440 &&
        existsSync(join(refs, reference + ".png"))
          ? await readFile(join(refs, reference + ".png"))
          : null;
      for (const section of measured.sections) {
        if (target && !target.has(section.name)) continue;
        if (section.height < 3) continue;
        const name = join(dir, stem + "-" + section.name + ".png");
        await sharp(actual)
          .extract({
            left: 0,
            top: section.y,
            width: viewport.width,
            height: section.height,
          })
          .png()
          .toFile(name);
        shots.push(webPath(name));
        const ref = reference && references[reference]?.[section.name];
        if (source && ref)
          diffs.push(await difference(actual, source, section, ref, dir));
      }
    }
    if (
      (round === 13 && viewport.width === 1440) ||
      ((round === 15 || fullAudit) && [390, 1440].includes(viewport.width))
    ) {
      const scan = await scanAccessibility(page);
      axe = scan.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target.join(" ")),
      }));
    }
    if ([2, 8, 9, 15].includes(round) || fullAudit) {
      const capture = async (name: string, selector: string) => {
        const button = page.locator(selector).first();
        if (!(await button.isVisible())) return;
        await button.click({ timeout: 5000 });
        const file = join(dir, stem + "-" + name + ".png");
        await page.screenshot({ path: file, animations: "disabled" });
        states.push(webPath(file));
        await page.keyboard.press("Escape");
      };
      if (path === "/" && [390, 1440].includes(viewport.width)) {
        await capture("mobile-menu", 'button[aria-label="Open navigation"]');
        await capture("desktop-dropdown", 'button[aria-label="Safaris menu"]');
      }
      if (path === figmaRoutes[2].route && [390, 1440].includes(viewport.width))
        await capture(
          "gallery-open",
          'button[aria-label="Open photo gallery"]',
        );
      if (path === "/inquiry" && [390, 1440].includes(viewport.width))
        await capture("required-fields", 'button[type="submit"]');
      if (path === figmaRoutes[7].route && [390, 1440].includes(viewport.width))
        await capture("faq-open", ".faq-list details:not([open]) summary");
    }
    return {
      path,
      viewport,
      round,
      errors,
      consoleErrors,
      network,
      axe,
      shots,
      diffs,
      states,
      links,
      ...measured,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
    return {
      path,
      viewport,
      round,
      errors,
      consoleErrors,
      network,
      axe,
      shots,
      diffs,
      states,
      links: [],
      forms: 0,
    };
  } finally {
    await page.close();
  }
}

const sectionsByPhase: Record<number, string[]> = {
  1: ["hero", "overview", "footer"],
  2: ["header", "footer", "hero"],
  3: ["hero", "plan-your-trip"],
  4: ["hero", "overview", "about", "our-story", "inquiry"],
  5: ["hero", "footer", "about", "why-trust-us"],
  6: ["hero", "overview", "wildlife", "guest-stories"],
  7: ["destinations", "trips", "trip-catalog", "reviews", "guides"],
  8: ["header", "hero", "trips", "trip-navigation"],
  9: ["inquiry", "trip-planner", "what-happens-next"],
  10: ["hero", "trip-planner", "inquiry", "footer"],
  11: ["hero", "trip-catalog", "destinations", "footer"],
  12: ["hero", "overview", "footer"],
  13: ["header", "hero"],
  14: ["hero", "footer"],
};
function schedule(round: number) {
  let paths = routes,
    widths = viewports;
  if (!fullAudit && round !== 15) {
    paths =
      round === 13 || round === 14
        ? routes
        : routes.filter((p) => figmaRoutes.some((ref) => ref.route === p));
    widths = viewports.filter((v) =>
      round === 10
        ? v.width <= 430
        : round === 11
          ? [768, 1024].includes(v.width)
          : round === 12
            ? v.width >= 1280
            : [2, 8, 9].includes(round)
              ? [390, 1440].includes(v.width)
              : v.width === 1440,
    );
    if (round === 9) paths = paths.filter((p) => ["/", "/inquiry"].includes(p));
  }
  return paths.flatMap((path) =>
    widths
      .filter((v) => !filterWidths || filterWidths.includes(v.width))
      .map((viewport) => ({ path, viewport })),
  );
}
const escape = (value: unknown) =>
  String(value).replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ]!,
  );
const webServer = process.env.AUDIT_BASE_URL
  ? undefined
  : spawn(
      "npm",
      ["run", "dev", "--", "--hostname", "127.0.0.1", "--port", "3173"],
      { cwd, stdio: "inherit" },
    );
await mkdir(reports, { recursive: true });
try {
  for (let attempt = 0; attempt < 60; attempt++) {
    const ok = await fetch(base, { signal: AbortSignal.timeout(2000) })
      .then((r) => r.ok)
      .catch(() => false);
    if (ok) break;
    if (attempt === 59) throw Error("Site did not start at " + base);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    args: ["--no-sandbox"],
  });
  try {
    for (let round = startRound; round < startRound + rounds; round++) {
      const jobs = schedule(round),
        results: Array<Awaited<ReturnType<typeof inspect>>> = [];
      let index = 0;
      const targets = sectionsByPhase[round];
      await Promise.all(
        Array.from(
          {
            length: Math.min(
              Number(process.env.AUDIT_WORKERS) || 4,
              jobs.length,
            ),
          },
          async () => {
            const context = await browser.newContext({
              deviceScaleFactor: 1,
              reducedMotion: "reduce",
            });
            try {
              while (index < jobs.length) {
                const { path, viewport } = jobs[index++];
                const result = await inspect(
                  context,
                  path,
                  viewport,
                  round,
                  targets && !fullAudit ? new Set(targets) : undefined,
                );
                results.push(result);
                if (result.errors.length || result.axe.length)
                  console.log(
                    round,
                    path,
                    viewport.width,
                    [...result.errors, ...result.axe.map((x) => x.id)].join(
                      " | ",
                    ),
                  );
              }
            } finally {
              await context.close();
            }
          },
        ),
      );
      results.sort(
        (a, b) =>
          a.path.localeCompare(b.path) || a.viewport.width - b.viewport.width,
      );
      const stats = {
        round,
        phase: phases[round - 1],
        routes: new Set(results.map((r) => r.path)).size,
        viewports: [...new Set(results.map((r) => r.viewport.width))].sort(
          (a, b) => a - b,
        ),
        cases: results.length,
        screenshots: results.reduce(
          (n, r) => n + r.shots.length + r.states.length,
          0,
        ),
        sectionsCompared: results.reduce((n, r) => n + r.diffs.length, 0),
        controls: results.reduce((n, r) => n + r.links.length, 0),
        links: results.reduce(
          (n, r) => n + r.links.filter((l) => l.tag === "a").length,
          0,
        ),
        buttons: results.reduce(
          (n, r) =>
            n + r.links.filter((l) => l.tag === "button" && l.enabled).length,
          0,
        ),
        forms: results.reduce((n, r) => n + r.forms, 0),
        findings: results.reduce(
          (n, r) =>
            n +
            r.errors.length +
            r.consoleErrors.length +
            r.network.length +
            r.axe.length,
          0,
        ),
      };
      const name = runName + "-round-" + String(round).padStart(2, "0");
      const rows = results
        .map(
          (r) =>
            "<tr><td>" +
            escape(r.path) +
            "</td><td>" +
            r.viewport.width +
            "×" +
            r.viewport.height +
            "</td><td>" +
            [...r.shots, ...r.states]
              .map(
                (p) =>
                  '<a href="' +
                  escape(p) +
                  '">' +
                  escape(p.split("/").at(-1)) +
                  "</a>",
              )
              .join(" · ") +
            "</td><td>" +
            r.diffs
              .map(
                (d) =>
                  escape(d.section) +
                  " " +
                  d.percent +
                  "% (" +
                  d.actualHeight +
                  "/" +
                  d.referenceHeight +
                  " px) " +
                  [
                    ["Figma", d.reference],
                    ["site", d.implementation],
                    ["diff", d.diff],
                  ]
                    .map(
                      ([label, p]) =>
                        '<a href="' + escape(p) + '">' + label + "</a>",
                    )
                    .join(" / "),
              )
              .join("<br>") +
            "</td><td>" +
            escape(
              [
                ...r.errors,
                ...r.consoleErrors,
                ...r.network,
                ...r.axe.map((a) => a.id + " " + a.targets.join(", ")),
              ].join(" | "),
            ) +
            "</td></tr>",
        )
        .join("");
      const html =
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>Visual audit</title><style>body{font:15px/1.5 system-ui;margin:30px;color:#16201a}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ded8cc;padding:8px;text-align:left;vertical-align:top}th{background:#f7f4ee}th:nth-child(3){width:34%}a{color:#1f4d2e}</style><h1>Round ' +
        round +
        " · " +
        escape(stats.phase) +
        "</h1><p>" +
        escape(JSON.stringify(stats)) +
        "</p><p>Pixel comparisons use the original 1440px reference, aligned to the start of each section. Height differences are included. Inspect layout and typography directly before accepting changes.</p><table><thead><tr><th>Route</th><th>Viewport</th><th>Screenshots</th><th>Reference comparison</th><th>Findings</th></tr></thead><tbody>" +
        rows +
        "</tbody></table></html>";
      await Promise.all([
        writeFile(
          join(reports, name + ".json"),
          JSON.stringify({ stats, results }, null, 2),
        ),
        writeFile(join(reports, name + ".html"), html),
      ]);
      console.log(JSON.stringify(stats));
    }
  } finally {
    await browser.close();
  }
} finally {
  webServer?.kill();
}
