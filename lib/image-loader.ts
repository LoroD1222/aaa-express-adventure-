import type { ImageLoaderProps } from "next/image";

export default function imageLoader({ src, width, quality = 75 }: ImageLoaderProps) {
  return `/api/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}
