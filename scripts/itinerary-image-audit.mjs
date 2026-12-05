import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { chromium, request } from "@playwright/test";
import sharp from "sharp";

const baseURL = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3224";
const output = resolve(process.argv.find((arg) => arg.startsWith("--output="))?.slice(9) ||
  "artifacts/reports/itinerary-images");
const capture = process.argv.includes("--screenshots");
const viewports = [
  [1440, 900], [1920, 1080], [768, 1024], [1024, 768], [375, 812], [390, 844], [430, 932],
];
const requestedWidths = process.argv.find((arg) => arg.startsWith("--widths="))?.slice(9).split(",").map(Number);
const sizes = requestedWidths
  ? [...new Set(requestedWidths)].flatMap((width) => viewports.filter(([candidate]) => candidate === width))
  : viewports;
if (sizes.length === 0) throw new Error("Choose at least one supported viewport width.");
const credits = JSON.parse(await readFile("lib/itinerary-photo-credits.json", "utf8"));
const creditByFile = new Map(credits.map((credit) => [credit.file, credit]));

const api = await request.newContext({ baseURL });
const sitemap = await api.get("/sitemap.xml");
if (!sitemap.ok()) throw new Error("The preview sitemap returned " + sitemap.status());
const pathFile = process.argv.find((arg) => arg.startsWith("--paths-file="))?.slice(13);
const selectedPaths = pathFile && new Set(JSON.parse(await readFile(pathFile, "utf8")));
const paths = [...new Set([...((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g))]
  .map((match) => new URL(match[1]).pathname)
  .filter((path) => path.startsWith("/safaris/") && (!selectedPaths || selectedPaths.has(path))))].sort();
if (!paths.length) throw new Error("The preview sitemap contains no itinerary routes.");

function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const value = key(row);
    if (groups.has(value)) groups.get(value).push(row);
    else groups.set(value, [row]);
  }
  return groups;
}

const digest = (buffer) => createHash("sha256").update(buffer).digest("hex");
const normalizeSrc = (value) => {
  if (!value || value.startsWith("data:")) return null;
  const url = new URL(value, baseURL);
  if (url.pathname === "/api/images" || url.pathname === "/_next/image") return url.searchParams.get("url");
  return url.origin === new URL(baseURL).origin ? decodeURIComponent(url.pathname) : url.href;
};

async function inspectPage(page, path, viewport) {
  const response = await page.goto(path, { waitUntil: "domcontentloaded" });
  if (!response?.ok()) throw new Error(path + " returned " + response?.status());
  const expand = page.getByRole("button", { name: "Show all days" });
  if (await expand.count()) {
    await expand.click();
  }
  const assets = await page.evaluate(async () => {
    await document.fonts.ready;
    const itineraryDays = [...document.querySelectorAll("[data-itinerary-day]")];
    for (const day of itineraryDays) day.open = true;
    const roleOf = (image) => {
      const src = image.getAttribute("src") ?? "";
      if (src.split("?")[0].endsWith(".svg") || src.includes("/itinerary-assets/meal.png") ||
        src.includes("%2Fitinerary-assets%2Fmeal.png")) return "shared UI";
      if (image.closest(".page-hero-media")) return "hero";
      if (image.closest(".itinerary-day-photo")) return "day";
      if (image.closest(".itinerary-accommodation")) return "accommodation";
      if (image.closest("#overview .gallery")) return "gallery";
      if (image.closest("#inclusions")) return "inclusions";
      if (image.closest(".trip-card")) return "related card";
      if (image.closest("[data-section='plan-your-trip']")) return "shared promo";
      if (image.closest("#reviews")) return "shared review";
      return "shared UI";
    };
    const photos = [...document.images].filter((image) => !image.closest(".leaflet-container, .lightbox"));
    for (const photo of photos) photo.loading = "eager";
    await Promise.all(photos.map((photo) => photo.decode().catch(() => undefined)));
    const title = document.querySelector("h1")?.textContent?.trim();
    const boxes = [...document.querySelectorAll(".page-hero, .gallery-stage, .itinerary-day-photo, .inclusions-layout .photo-box, .trip-photo")]
      .map((element) => {
        const box = element.getBoundingClientRect();
        return {
          x: box.left + window.scrollX,
          y: box.top + window.scrollY,
          width: box.width,
          height: box.height,
          role: element.matches(".page-hero") ? "hero" :
            element.matches(".itinerary-day-photo") ? "day" :
            element.matches(".trip-photo") ? "related card" :
            element.matches(".photo-box") ? "inclusions" :
            element.closest(".itinerary-accommodation") ? "accommodation" : "gallery",
          day: element.closest("[data-itinerary-day]")?.getAttribute("data-itinerary-day") ?? null,
        };
      }).filter(({ width, height }) => width > 0 && height > 0);
    const rows = photos.map((photo) => {
      const day = photo.closest("[data-itinerary-day]");
      const related = photo.closest(".trip-card");
      const thumb = photo.closest(".gallery-thumbs > button");
      const role = roleOf(photo);
      return {
        trip: title,
        role,
        day: day?.getAttribute("data-itinerary-day") ?? null,
        dayLabel: day?.querySelector("summary small")?.textContent?.trim() ?? null,
        dayTitle: day?.querySelector("summary > span")?.textContent?.trim() ?? null,
        cardTitle: related?.querySelector("h3")?.textContent?.trim() ?? null,
        cardHref: related?.querySelector("h3 a")?.getAttribute("href") ?? null,
        src: photo.currentSrc || photo.getAttribute("src"),
        alt: photo.alt || thumb?.getAttribute("aria-label")?.replace(/^Show photo \d+: /, "") || "",
        loaded: Boolean(photo.naturalWidth),
      };
    });
    return {
      rows,
      boxes,
      days: itineraryDays.map((day) => ({
        day: day.getAttribute("data-itinerary-day"),
        label: day.querySelector("summary small")?.textContent?.trim(),
        title: day.querySelector("summary > span")?.textContent?.trim(),
        description: day.querySelector(".itinerary-day-copy")?.innerText?.replace(/^What to expect\s*/, "").trim(),
        stay: day.querySelector(".itinerary-accommodation")?.innerText?.trim() ?? null,
        hasPhoto: Boolean(day.querySelector(".itinerary-day-photo img")),
      })),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      ogImage: document.querySelector("meta[property='og:image']")?.getAttribute("content") ?? null,
    };
  });
  const frames = [];
  if (capture) {
    const directory = join(output, String(viewport.width));
    await mkdir(directory, { recursive: true });
    const slug = path.split("/").at(-1);
    const options = { type: "jpeg", quality: 63, animations: "disabled", scale: "css" };
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    if (height <= 12500) {
      await page.screenshot({ ...options, path: join(directory, slug + ".jpg"), fullPage: true });
      frames.push({ file: slug + ".jpg", x: 0, y: 0, width: viewport.width, height });
    } else {
      const width = viewport.width;
      const segmentHeight = 10000;
      const stride = 9000;
      for (let y = 0, index = 1; y < height; y += stride, index++) {
        const frame = { x: 0, y, width, height: Math.min(segmentHeight, height - y) };
        const file = slug + "-" + index + ".jpg";
        await page.screenshot({ ...options, path: join(directory, file), fullPage: true, clip: frame });
        frames.push({ ...frame, file });
      }
    }
  }
  const references = assets.rows.map((row) => {
    const src = normalizeSrc(row.src);
    const credit = creditByFile.get(src);
    return {
      ...row,
      src,
      route: path,
      ...(credit && {
        subject: credit.subject,
        source: credit.source,
        license: credit.license,
        licenseUrl: credit.licenseUrl,
      }),
    };
  });
  return {
    ...assets,
    frames,
    rows: [...groupBy(references, (row) =>
      [row.role, row.day, row.cardTitle, row.src].join("|")).values()].map((duplicates) => duplicates[0]),
  };
}

async function publicImages(directory = "public") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return publicImages(path);
    return /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(entry.name) ? [path] : [];
  }));
  return files.flat();
}

async function inspectFile(path) {
  const buffer = await readFile(path);
  const hash = digest(buffer);
  if (extname(path).toLowerCase() === ".svg") return { path, hash };
  try {
    const image = sharp(buffer);
    const { width, height } = await image.metadata();
    const pixels = await image.rotate().resize(9, 8, { fit: "fill" }).greyscale().raw().toBuffer();
    let fingerprint = 0n;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        fingerprint = (fingerprint << 1n) | BigInt(pixels[y * 9 + x] > pixels[y * 9 + x + 1]);
      }
    }
    return { path, hash, width, height, fingerprint: fingerprint.toString(16) };
  } catch (error) {
    return { path, hash, error: String(error) };
  }
}

function nearCopies(files) {
  const photos = files.filter(({ fingerprint }) => fingerprint);
  const values = photos.map(({ fingerprint }) => BigInt("0x" + fingerprint));
  const pairs = [];
  for (let a = 0; a < photos.length; a++) {
    for (let b = a + 1; b < photos.length; b++) {
      if (photos[a].hash === photos[b].hash) continue;
      let difference = values[a] ^ values[b];
      let distance = 0;
      while (difference && distance <= 5) {
        difference &= difference - 1n;
        distance++;
      }
      if (distance <= 5) pairs.push({ files: [photos[a].path, photos[b].path], distance });
    }
  }
  return pairs;
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}),
});
const pages = [];
const errors = [];
try {
  for (const [width, height] of sizes) {
    const viewport = { width, height };
    const context = await browser.newContext({ baseURL, viewport, reducedMotion: "reduce" });
    await context.route("https://tile.openstreetmap.org/**", (route) => route.abort());
    let next = 0;
    await Promise.all(Array.from({ length: 4 }, async () => {
      const page = await context.newPage();
      while (next < paths.length) {
        const path = paths[next++];
        try {
          pages.push({ path, width, ...(await inspectPage(page, path, viewport)) });
        } catch (error) {
          errors.push({ path, width, error: String(error) });
        }
      }
      await page.close();
    }));
    await context.close();
    console.log(width + " px: " + pages.filter((page) => page.width === width).length + "/" + paths.length + " pages inspected");
  }
} finally {
  await browser.close();
  await api.dispose();
}
const inventoryWidth = sizes[0][0];
const primaryPages = pages.filter((page) => page.width === inventoryWidth).sort((a, b) => a.path.localeCompare(b.path));
const references = primaryPages.flatMap(({ rows }) => rows);
const used = new Set(references.map(({ src }) => src).filter(Boolean));
const files = [];
const imagePaths = await publicImages();
for (let start = 0; start < imagePaths.length; start += 16) {
  files.push(...await Promise.all(imagePaths.slice(start, start + 16).map(inspectFile)));
}
const localFiles = new Map(files.map((file) => ["/" + file.path.slice("public/".length), file]));
const duplicates = [...groupBy(references.filter(({ src }) => src), ({ src }) => src).values()]
  .filter((rows) => rows.length > 1);
const photoRoles = new Set(["hero", "day", "gallery", "accommodation", "related card", "inclusions"]);
const photoReferences = references.filter(({ role }) => photoRoles.has(role));
const routeCovers = new Map(primaryPages.map(({ path, rows }) => [path, rows.find(({ role }) => role === "hero")?.src]));
const editorialReferences = photoReferences.filter(({ role, src, cardHref }) =>
  role !== "accommodation" && !(role === "related card" && routeCovers.get(cardHref) === src));
const editorialDuplicates = [...groupBy(editorialReferences, ({ src }) => src).values()].filter((rows) => rows.length > 1);
const dayAssets = new Set(editorialReferences.filter(({ role }) => role === "day").map(({ src }) => src));
const dayDuplicates = [...groupBy(references.filter(({ role, src }) => role === "day" && src), ({ src }) => src).values()]
  .filter((rows) => rows.length > 1);
const bytes = [...groupBy(files, ({ hash }) => hash).values()].filter((rows) => rows.length > 1);
const broken = pages.flatMap(({ width, rows }) => rows.filter(({ loaded }) => !loaded).map((row) => ({ ...row, width })));
const summary = {
  routes: paths.length,
  inspectedRoutes: primaryPages.length,
  viewportVisits: pages.length,
  days: primaryPages.reduce((total, page) => total + page.days.length, 0),
  missingDayImages: primaryPages.flatMap(({ path, days }) => days.filter((day) => !day.hasPhoto).map((day) => ({ path, ...day }))),
  photoReferences: photoReferences.length,
  distinctPhotoUrls: new Set(photoReferences.map(({ src }) => src).filter(Boolean)).size,
  repeatedDayUrls: dayDuplicates.length,
  extraDayUses: dayDuplicates.reduce((count, rows) => count + rows.length - 1, 0),
  repeatedImageUrls: duplicates.length,
  repeatedEditorialUrls: editorialDuplicates.length,
  repeatedEditorialAcrossPages: editorialDuplicates.filter((rows) => new Set(rows.map(({ route }) => route)).size > 1).length,
  exactFileDuplicates: bytes.length,
  brokenImageLoads: broken.length,
  horizontalOverflow: pages.filter(({ overflow }) => overflow).map(({ path, width }) => ({ path, width })),
};
await writeFile(join(output, "inventory.json"), JSON.stringify({
  summary,
  errors,
  pages: primaryPages,
  assets: files,
  exactFileDuplicates: bytes,
  nearCopies: nearCopies(files.filter(({ path }) => used.has("/" + path.slice("public/".length)))),
  duplicateUrls: duplicates,
  editorialDuplicates,
  dayFileDuplicates: bytes.filter((rows) => rows.filter(({ path }) => dayAssets.has("/" + path.slice("public/".length))).length > 1),
  sameItineraryDayRepeats: dayDuplicates.flatMap((rows) => [...groupBy(rows, ({ route }) => route).values()].filter((entries) => entries.length > 1)),
  repeatedDaysAcrossItineraries: dayDuplicates.filter((rows) => new Set(rows.map(({ route }) => route)).size > 1),
  missingFiles: references.filter(({ src }) => src?.startsWith("/") && !localFiles.has(src)),
  undersized: photoReferences.filter(({ role, src }) => {
    const file = localFiles.get(src);
    return file?.width && (file.width < (role === "hero" ? 1300 : 700) || file.height < 400);
  }),
  missingAlt: photoReferences.filter(({ alt }) => !alt?.trim()),
  broken,
}, null, 2) + "\n");
if (capture) {
  const frames = pages.map(({ path, width, boxes, frames }) => ({ path, width, boxes, frames }));
  await writeFile(join(output, "screenshots.json"), JSON.stringify(frames, null, 2) + "\n");
}
console.log(JSON.stringify(summary, null, 2));
if (errors.length) process.exitCode = 1;
