import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { encodeImage, IMAGE_BYTE_LIMIT, MAX_IMAGE_INPUT_BYTES, RASTER_IMAGE_PATTERN } from "@/lib/image-budget.mjs";

export const runtime = "nodejs";

const publicRoot = join(process.cwd(), "public");
const localPath = /^(?:\/[\w-]+)*\/[\w.-]+$/;
const sanityProject = process.env.SANITY_PROJECT_ID;
const sanityDataset = process.env.SANITY_DATASET || "production";
const sanityPrefix = `/images/${sanityProject}/${sanityDataset}/`;

function getSanityUrl(source: string) {
  const url = URL.parse(source);
  if (!sanityProject || url?.origin !== "https://cdn.sanity.io" || url.username || url.password ||
      !url.pathname.startsWith(sanityPrefix) || url.search || url.hash) return null;

  const filename = url.pathname.slice(sanityPrefix.length);
  return /^[\w-]+\.[a-z]+$/i.test(filename) && RASTER_IMAGE_PATTERN.test(filename) ? url : null;
}

async function readSanityImage(url: URL, width: number) {
  url.searchParams.set("w", String(width));
  url.searchParams.set("fit", "max");
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(8000) });
  if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("image/") ||
      Number(response.headers.get("content-length")) > MAX_IMAGE_INPUT_BYTES) {
    await response.body?.cancel();
    throw new Error("Invalid upstream image");
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks, length);
    length += value.byteLength;
    if (length > MAX_IMAGE_INPUT_BYTES) {
      await reader.cancel();
      throw new Error("Upstream image exceeds the input limit");
    }
    chunks.push(value);
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const source = params.get("url") ?? "";
  const rawWidth = params.get("w") ?? "";
  const width = Number(rawWidth);
  const quality = params.get("q");
  if (!/^\d{2,4}$/.test(rawWidth) || width < 16 || width > 1920 || (quality !== "75" && quality !== "85")) {
    return new Response(null, { status: 400 });
  }

  const isLocal = localPath.test(source) && RASTER_IMAGE_PATTERN.test(source);
  const remote = isLocal ? null : getSanityUrl(source);
  if (!isLocal && !remote) return new Response(null, { status: 400 });

  try {
    const input = remote ? await readSanityImage(remote, width) : await readFile(join(publicRoot, source));
    const image = await encodeImage(input, { format: "webp", width, quality: Number(quality), reuseSource: true });
    if (image.byteLength >= IMAGE_BYTE_LIMIT) return new Response(null, { status: 422 });

    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(image.byteLength),
        "Cache-Control": process.env.NODE_ENV === "production"
          ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400"
          : "no-store",
      },
    });
  } catch {
    return new Response(null, { status: remote ? 502 : 404 });
  }
}
