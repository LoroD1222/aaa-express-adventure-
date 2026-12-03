import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import { chromium, type BrowserContext, type Page } from "@playwright/test";
import { scanAccessibility } from "./axe.ts";
import { controlSelector, inspectControlStates } from "./control-states.ts";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import sharp from "sharp";
import { allRoutes, figmaRoutes, viewports } from "../lib/routes.ts";
import { mobile, origin } from "../lib/site.ts";

const phases = [
  "Global visual structure",
  "Header and navigation",
  "Hero sections",
  "Typography",
  "Color accuracy",
  "Images and galleries",
  "Cards and content grids",
  "Buttons and interactive elements",
  "Forms and trip planner",
  "Small mobile",
  "Standard mobile",
  "Tablet",
  "Desktop",
  "Animation, accessibility and performance",
  "Final complete comparison",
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
    "trip-navigation": [760, 100],
    overview: [860, 700],
    "trip-highlights": [1560, 304],
    itinerary: [1864, 2265],
    inclusions: [4129, 908],
    "plan-your-trip": [5037, 589],
    reviews: [5626, 974],
    trips: [6600, 948],
    faq: [7548, 1002],
    footer: [8550, 571],
  },
  trips: {
    hero: [0, 580],
    "trip-catalog": [580, 2925],
    "trip-filters": [580, 209],
    "trip-grid": [789, 2716],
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
    "review-filters": [866, 87],
    "review-grid": [953, 1772],
    "review-more": [2725, 145],
    "plan-your-trip": [2870, 589],
    footer: [3459, 571],
  },
  destinations: {
    hero: [0, 520],
    destinations: [520, 1881],
    "destination-filters": [520, 125],
    "destination-grid": [645, 1756],
    "plan-your-trip": [2401, 589],
    footer: [2990, 571],
  },
  serengeti: {
    hero: [0, 720],
    "destination-facts": [720, 268],
    overview: [988, 787],
    "trip-highlights": [1775, 208],
    location: [1983, 752],
    wildlife: [2735, 552],
    migration: [3287, 752],
    activities: [4039, 798],
    transport: [4837, 399],
    "park-comparison": [5236, 694],
    "best-time": [5930, 779],
    "stay-and-bring": [6709, 657],
    "trips-here": [7366, 892],
    faq: [8258, 624],
    "plan-your-trip": [8882, 593],
    footer: [9475, 571],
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
const footerProfile = arg("profile") === "footer";
const interactionProfile = arg("profile") === "interactions";
const interactionPhases = [
  "Global visual comparison",
  "Header hover and navigation",
  "Button hover and activation",
  "Card hover and navigation",
  "Text links, social links and footer",
  "Calendar opening, closing and positioning",
  "Calendar month and year navigation",
  "Calendar selection and validation",
  "Trip planner journey",
  "Form validation and submission",
  "Galleries, carousels and lightboxes",
  "Filters, dropdowns, accordions and tabs",
  "Mobile interaction",
  "Tablet and desktop interaction",
  "Full visual and functional regression",
];
const footerPhases = [
  ...phases.slice(0, 9),
  "Footer layout and functionality",
  ...phases.slice(9, 13),
  phases[14],
];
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
const output = arg("output");
const reports = output
  ? join(cwd, output, "reports")
  : join(cwd, "artifacts/reports");
const compare = (arg("mode") ?? "compare") === "compare";
if (!["compare", "capture"].includes(arg("mode") ?? "compare"))
  throw Error("Use --mode=compare or --mode=capture.");
const checkpoint = process.argv.includes("--checkpoint");
const failOnFindings = process.argv.includes("--fail-on-findings");
const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3173";
const refs =
  process.env.FIGMA_REFERENCE_DIR || join(cwd, "artifacts/references");
const runName = arg("run") || "latest";
if (!/^[a-z0-9-]+$/i.test(runName))
  throw Error("Run names use letters, numbers and hyphens.");
const scopes = process.argv.includes("--sections-only");
const fullAudit = !interactionProfile && !checkpoint && rounds === 1 && startRound === 1;
const fileRoot = join(
  cwd,
  output ? output + "/implementation" : "artifacts/screenshots",
  runName,
);
const comparisonRoot = output
  ? join(cwd, output, "comparisons", runName)
  : fileRoot;
const differenceRoot = output
  ? join(cwd, output, "differences", runName)
  : fileRoot;

type Viewport = (typeof viewports)[number];
type VisualDiff = {
  section: string;
  reference: string;
  implementation: string;
  diff: string;
  comparison: string;
  percent: number;
  referenceHeight: number;
  actualHeight: number;
};
type LinkCheck = {
  domIndex: number;
  tag: string;
  type: string;
  text: string;
  name: string;
  href: string | null;
  enabled: boolean;
  inViewport: boolean;
  hasAction: boolean;
  section: string;
  expectedBehavior: string;
  mobileBehavior: string;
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
  // Let the application hydrate before changing lazy image attributes for capture.
  await page
    .waitForLoadState("networkidle", { timeout: 7000 })
    .catch(() => undefined);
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
  diffDir: string,
): Promise<VisualDiff> {
  const left = join(dir, o.name + "-figma.png"),
    right = join(dir, o.name + "-web.png"),
    diff = join(diffDir, o.name + "-diff.png"),
    comparison = join(dir, o.name + "-comparison.png");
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
    sharp({ create: { width: 2880, height, channels: 3, background: "#fff" } })
      .composite(
        prepared.map((input, index) => ({ input, left: index * 1440, top: 0 })),
      )
      .png()
      .toFile(comparison),
  ]);
  return {
    section: o.name,
    reference: webPath(left),
    implementation: webPath(right),
    diff: webPath(diff),
    comparison: webPath(comparison),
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
    signal: AbortSignal.timeout(25000),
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
    .locator(controlSelector)
    .evaluateAll((elements) =>
      elements
        .filter((el) => {
          const box = el.getBoundingClientRect();
          const disclosure = el.closest("details:not([open])");
          return (
            box.width > 1 &&
            box.height > 1 &&
            getComputedStyle(el).visibility !== "hidden" &&
            !el.closest('[aria-hidden="true"], [inert]') &&
            (!disclosure || disclosure.querySelector("summary")?.contains(el))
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
          const tag = el.tagName.toLowerCase();
          const section =
            el.closest<HTMLElement>("[data-section]")?.dataset.section ||
            "page";
          const onRail = Boolean(el.closest(".trip-rail,.story-rail"));
          return {
            domIndex: elements.indexOf(el),
            tag,
            section,
            expectedBehavior: href
              ? "Open " + href
              : tag === "summary"
                ? "Toggle disclosure"
                : tag === "select" || tag === "input" || tag === "textarea"
                  ? "Accept or change a value"
                  : "Activate " + (name || "control"),
            mobileBehavior:
              innerWidth <= 430
                ? onRail
                  ? "Reachable in swipe rail"
                  : rect.left >= -1 && rect.right <= innerWidth + 1
                    ? "Fits viewport"
                    : "Extends beyond viewport"
                : "Desktop or tablet",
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
  type ControlState = Awaited<ReturnType<typeof inspectControlStates>>[number] & { scope: string };
  const controlStates: ControlState[] = [];
  const roundDir = "round-" + String(round).padStart(2, "0");
  const dir = join(fileRoot, roundDir, slug(path));
  const compareDir = join(comparisonRoot, roundDir, slug(path));
  const diffDir = join(differenceRoot, roundDir, slug(path));
  await mkdir(dir, { recursive: true });
  const stem = viewport.width + "x" + viewport.height;
  const includeSections =
    ((fullAudit || round === 15) && [390, 1440].includes(viewport.width)) ||
    Boolean(target) ||
    round === 1;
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
    const stateInventory: LinkCheck[] = [];
    const broken: string[] = [];
    const localHashes = new Set(
      await page.locator("[id]").evaluateAll((els) => els.map((el) => el.id)),
    );
    async function verifyLinks(items: LinkCheck[]) {
      await Promise.all(items.map(async (link) => {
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
        } else if (url.hostname === "wa.me") {
          const valid =
            url.protocol === "https:" &&
            url.pathname === "/" + mobile.replace(/\D/g, "") &&
            Boolean(url.searchParams.get("text")?.trim());
          if (!valid) broken.push(href);
          link.actionStatus = valid
            ? "WhatsApp number and message verified"
            : "WhatsApp number or message is invalid";
        } else {
          link.actionStatus =
            url.protocol === "https:" ||
            url.protocol === "mailto:" ||
            url.protocol === "tel:"
              ? "External destination recorded"
              : "Unsupported protocol";
          if (link.actionStatus === "Unsupported protocol") broken.push(href);
        }
      }));
    }
    await verifyLinks(links);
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
        compare &&
        reference &&
        viewport.width === 1440 &&
        existsSync(join(refs, reference + ".png"))
          ? await readFile(join(refs, reference + ".png"))
          : null;
      if (source) {
        const info = await sharp(source).metadata();
        if (info.width !== viewport.width)
          throw Error("Reference width must match the screenshot viewport.");
        await Promise.all([
          mkdir(compareDir, { recursive: true }),
          mkdir(diffDir, { recursive: true }),
        ]);
        if (round === 1 || round === 15) {
          const height = (await sharp(actual).metadata()).height!;
          diffs.push(
            await difference(
              actual,
              source,
              { name: "full-page", y: 0, height },
              [0, info.height!],
              compareDir,
              diffDir,
            ),
          );
        }
      }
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
          diffs.push(
            await difference(actual, source, section, ref, compareDir, diffDir),
          );
      }
    }
    if (
      (round === (footerProfile ? 10 : 14) && [390, 1440].includes(viewport.width)) ||
      ((round === 15 || fullAudit) && [390, 1440].includes(viewport.width))
    ) {
      const scan = await scanAccessibility(page);
      axe = scan.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target.join(" ")),
      }));
    }
    const openStateRounds = interactionProfile ? [2, 6, 7, 8, 9, 10, 11, 12, 13, 15] : [2, 8, 9, 15];
    if (openStateRounds.includes(round) || fullAudit) {
      const capture = async (
        name: string,
        selector: string,
        expected?: string,
        dismiss = true,
      ) => {
        const button = page.locator(selector).first();
        if (!(await button.isVisible())) return;
        await button.click({ timeout: 15000 });
        if (expected && !(await page.locator(expected).first().isVisible()))
          errors.push("Control did not open expected " + name + " state");
        if (expected) {
          const expanded = await inventory(page);
          const newlyVisible = expanded.filter(
            (item) =>
              ![...links, ...stateInventory].some(
                (baseItem) =>
                  item.section === baseItem.section &&
                  item.name === baseItem.name &&
                  item.href === baseItem.href,
              ),
          );
          await verifyLinks(newlyVisible);
          for (const link of newlyVisible) {
            link.actionStatus += " · " + name;
          }
          stateInventory.push(...newlyVisible);
          if (interactionProfile && round === 15 && viewport.width === 1440 && newlyVisible.length) {
            const observed = await inspectControlStates(page, newlyVisible.map((link) => link.domIndex));
            controlStates.push(...observed.map((state) => ({ ...state, scope: name })));
          }
        }
        const file = join(dir, stem + "-" + name + ".png");
        await page.screenshot({ path: file, animations: "disabled" });
        states.push(webPath(file));
        if (dismiss) await page.keyboard.press("Escape");
      };
      if (path === "/" && [390, 1440].includes(viewport.width)) {
        await capture(
          "mobile-menu",
          'button[aria-label="Open navigation"]',
          ".mobile-menu[open]",
        );
        for (const menu of ["safaris", "destinations", "about"]) {
          await capture(
            "desktop-dropdown-" + menu,
            'button[aria-controls="nav-' + menu + '"]',
            "#nav-" + menu + "[data-open=true]",
          );
        }
        if (viewport.width === 390) {
          await page.getByRole("button", { name: "Open navigation" }).click();
          for (const menu of ["Safaris", "Destinations", "About"]) {
            const selector = '.mobile-menu summary[aria-label="' + menu + ' submenu"]';
            await capture(
              "mobile-submenu-" + menu.toLowerCase(),
              selector,
              ".mobile-menu details[open] a",
              false,
            );
            await page.locator(selector).click();
          }
          await page.keyboard.press("Escape");
        }
      }
      if (path === figmaRoutes[2].route && [390, 1440].includes(viewport.width))
        await capture(
          "gallery-open",
          'button[aria-label="Open photo gallery"]',
          ".lightbox[open]",
        );
      const wizard = page.locator("form[data-inquiry-step]");
      const inquiryWizard = path === "/inquiry" && await wizard.count() > 0;
      const advanceInquiry = async (destination: number) => {
        const current = Number(await wizard.getAttribute("data-inquiry-step"));
        for (let step = current; step < destination; step++) {
          await wizard.getByRole("button", { name: "Next", exact: true }).click();
          await wizard.and(page.locator('[data-inquiry-step="' + (step + 1) + '"]')).waitFor();
        }
      };
      if (path === "/inquiry" && [390, 1440].includes(viewport.width) &&
          (!inquiryWizard || fullAudit || [10, 15].includes(round))) {
        await page.route("**/api/inquiry", (request) => request.abort());
        if (inquiryWizard) await advanceInquiry(8);
        await capture("required-fields", 'button[type="submit"]');
      }
      if (interactionProfile && ([6, 7, 8, 9, 13].includes(round) || (round === 15 && viewport.width === 1440))) {
        if (path === "/inquiry") {
          if (inquiryWizard) {
            const edit = wizard.getByRole("button", { name: "Edit travel dates", exact: true });
            if (await edit.isVisible()) await edit.click();
            else await advanceInquiry(3);
            await wizard.getByRole("button", { name: "Specific dates", exact: true }).click();
          }
          await capture("arrival-calendar", '.booking-date-trigger', ".booking-calendar[open]", false);
          if (round === 7) {
            await capture("arrival-next-month", '.booking-calendar button[aria-label="Next month"]', ".booking-calendar[open]", false);
            await capture("arrival-next-year", '.booking-calendar button[aria-label="Next year"]', ".booking-calendar[open]", false);
          }
          if (round === 8) {
            await capture("arrival-selected", ".booking-calendar [aria-current=date]");
          }
          await page.keyboard.press("Escape");
          if (await page.locator(".booking-calendar[open]").count()) errors.push("Arrival calendar remained open");
        }
        if (path === "/") {
          await capture("travel-month-picker", '.booking-date-trigger', ".booking-calendar[open]");
        }
      }
      if (path === figmaRoutes[7].route && [390, 1440].includes(viewport.width))
        await capture(
          "faq-open",
          ".faq-list details:not([open]) summary",
          ".faq-list details:nth-child(2)[open]",
        );
      if (inquiryWizard && round === 15 && viewport.width === 1440) {
        await page.reload();
        await ready(page);
      }
    }
    if (interactionProfile && round === 15 && viewport.width === 1440) {
      const observed = await inspectControlStates(page, links.map((link) => link.domIndex));
      controlStates.push(...observed.map((state) => ({ ...state, scope: "resting page" })));
      const resized = controlStates.filter((state) => state.hoverResized);
      if (resized.length) errors.push("Hover changed layout on " + resized.map((state) => links.find((link) => link.domIndex === state.index)?.name).join(", "));
    }
    if (footerProfile && round === 10) {
      const footer = page.getByRole("contentinfo");
      const top = footer.getByRole("link", { name: "Back to top" });
      await footer.getByRole("link", { name: "LinkedIn", exact: true }).focus();
      await page.keyboard.press("Tab");
      const focused = await top.evaluate(
        (link) => document.activeElement === link && link.matches(":focus-visible"),
      );
      if (!focused) errors.push("Footer back-to-top is not visibly keyboard focused");
      if (path === "/destinations") {
        const file = join(dir, stem + "-footer-focus.png");
        await footer.screenshot({ path: file, animations: "disabled" });
        states.push(webPath(file));
      }
      await page.keyboard.press("Enter");
      await page.waitForFunction(
        () => window.scrollY <= 1 && document.activeElement?.id === "main",
        undefined,
        { timeout: 5000 },
      );
    }
    if (broken.length)
      errors.push("Broken links: " + [...new Set(broken)].join(", "));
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
      links: [...links, ...stateInventory],
      controlStates,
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
      controlStates,
      forms: 0,
    };
  } finally {
    await page.close();
  }
}

const sectionsByPhase: Record<number, string[]> = {
  1: [],
  2: ["header", "footer", "hero"],
  3: ["hero", "plan-your-trip"],
  4: ["hero", "overview", "about", "our-story", "inquiry"],
  5: ["hero", "footer", "about", "why-trust-us"],
  6: ["hero", "overview", "wildlife", "guest-stories", "guides"],
  7: ["destinations", "trips", "trip-catalog", "reviews", "guides"],
  8: ["header", "hero", "trips", "trip-navigation"],
  9: ["inquiry", "trip-planner", "what-happens-next"],
  10: ["hero", "trip-planner", "inquiry", "footer"],
  11: ["hero", "trip-catalog", "destinations", "footer"],
  12: ["hero", "overview", "footer"],
  13: ["header", "hero", "footer"],
  14: ["hero", "footer"],
};
function schedule(round: number) {
  let paths = routes,
    widths = viewports;
  if (interactionProfile && round !== 15) {
    const pathsByRound: Record<number, string[]> = {
      2: ["/", "/safaris"],
      3: ["/", "/inquiry"],
      4: ["/", "/destinations", "/safaris"],
      6: ["/inquiry", "/"],
      7: ["/inquiry", "/"],
      8: ["/inquiry"],
      9: ["/", "/inquiry"],
      10: ["/inquiry"],
      11: ["/", figmaRoutes[2].route, "/reviews"],
      12: ["/safaris", "/destinations", "/reviews", figmaRoutes[2].route, figmaRoutes[7].route],
    };
    const widthsByRound: Record<number, number[]> = {
      2: [390, 1440], 6: [390, 1440], 9: [390, 1440], 10: [390, 1440],
      13: [320, 360, 375, 390, 414, 430], 14: [768, 1024, 1280, 1440, 1920],
    };
    paths = routes.filter((path) =>
      (pathsByRound[round] ?? figmaRoutes.map(({ route }) => route)).includes(path),
    );
    widths = viewports.filter(({ width }) => (widthsByRound[round] ?? [1440]).includes(width));
  } else if (!fullAudit && round !== 15) {
    paths =
      round === (footerProfile ? 10 : 14)
        ? routes
        : routes.filter((p) => figmaRoutes.some((ref) => ref.route === p));
    const widthsByRound: Record<number, number[]> = {
      2: [390, 1440],
      8: [390, 1440],
      9: [390, 1440],
      10: [320, 360, 375],
      11: [390, 414, 430],
      12: [768, 1024],
      13: [1280, 1440, 1920],
      14: [390, 1440],
    };
    const widthRound = footerProfile && round >= 10 ? (round === 10 ? 14 : round - 1) : round;
    widths = viewports.filter((v) =>
      (widthsByRound[widthRound] ?? [1440]).includes(v.width),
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
  const summary: { round: number }[] = [];
  try {
    for (let round = startRound; round < startRound + rounds; round++) {
      const jobs = schedule(round),
        results: Array<Awaited<ReturnType<typeof inspect>>> = [];
      let index = 0;
      const interactionTargets: Record<number, string[]> = {
        2: ["header", "hero"], 3: ["hero", "trip-planner", "inquiry"],
        4: ["destinations", "trip-grid", "trips"], 5: ["footer"],
        6: ["trip-planner", "inquiry"], 7: ["trip-planner", "inquiry"],
        8: ["inquiry"], 9: ["trip-planner", "inquiry"],
        10: ["inquiry", "what-happens-next"], 11: ["overview", "guest-stories", "reviews", "trips"],
        12: ["trip-filters", "review-filters", "destination-filters", "faq", "itinerary", "trip-navigation"],
        13: ["header", "hero", "trip-planner", "inquiry", "footer"], 14: ["header", "hero", "footer", "overview"],
      };
      const targets = interactionProfile
        ? interactionTargets[round]
        : footerProfile && round >= 10 && round < 15
          ? round === 10
            ? ["footer"]
            : sectionsByPhase[round - 1]
          : sectionsByPhase[round];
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
                  targets?.length && !fullAudit ? new Set(targets) : undefined,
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
        phase: (interactionProfile ? interactionPhases : footerProfile ? footerPhases : phases)[round - 1],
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
        ...(interactionProfile && {
          pointerStates: results.reduce((n, r) => n + r.controlStates.filter((state) => state.hover?.hovered).length, 0),
          focusStates: results.reduce((n, r) => n + r.controlStates.filter((state) => state.focusVisible !== null && state.focusVisible !== undefined).length, 0),
        }),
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
      summary.push(stats);
      if (failOnFindings && stats.findings) process.exitCode = 1;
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
                    ["Side by side", d.comparison],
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
    const summaryFile = join(reports, runName + "-summary.json");
    const previous = existsSync(summaryFile)
      ? (JSON.parse(await readFile(summaryFile, "utf8")) as { round: number }[])
      : [];
    const combined = new Map(previous.map((entry) => [entry.round, entry]));
    for (const entry of summary) combined.set(entry.round, entry);
    await writeFile(
      summaryFile,
      JSON.stringify(
        [...combined.values()].sort((a, b) => a.round - b.round),
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
} finally {
  webServer?.kill();
}
