import sharp from "sharp";

export const IMAGE_BYTE_LIMIT = 250_000;
export const RASTER_IMAGE_PATTERN = /\.(?:avif|gif|jpe?g|png|webp)$/i;
export const MAX_IMAGE_INPUT_BYTES = 16_000_000;

/**
 * @param {Buffer} input
 * @param {{format: "webp" | "jpeg", width: number, quality: number, reuseSource?: boolean}} options
 */
export async function encodeImage(input, { format, width, quality, reuseSource = false }) {
  const image = sharp(input, { animated: true, limitInputPixels: 40_000_000 });
  const metadata = await image.metadata();
  const canReuse = reuseSource && metadata.format === format && input.length < IMAGE_BYTE_LIMIT;
  const sourceWidth = metadata.autoOrient.width;
  let targetWidth = Math.min(width, sourceWidth);

  if (canReuse && targetWidth === sourceWidth) return input;

  while (true) {
    const resized = image.clone().autoOrient().resize({ width: targetWidth, withoutEnlargement: true });
    const output = await (format === "jpeg"
      ? resized.jpeg({ quality, mozjpeg: true })
      : resized.webp({ quality, smartSubsample: true })).toBuffer();

    if (canReuse && input.length <= output.length) return input;
    if (output.length < IMAGE_BYTE_LIMIT) return output;
    if (targetWidth === 1) throw new Error("Image cannot fit the byte limit");

    // Pixel count scales with the square of the width. Leave room for encoder variance.
    const scale = Math.min(0.88, Math.sqrt(IMAGE_BYTE_LIMIT / output.length) * 0.96);
    targetWidth = Math.max(1, Math.floor(targetWidth * scale));
  }
}
