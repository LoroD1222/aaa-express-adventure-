"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dataConnection, reducedDataQuery, savesData } from "@/lib/browser-preferences";
import { desktopHeroMedia, mobileHeroMedia } from "@/lib/home-hero-media";

const motionQuery = "(prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const preferences = [mobileHeroMedia, desktopHeroMedia, motionQuery, reducedDataQuery]
    .map((query) => window.matchMedia(query));
  const connection = dataConnection();
  for (const preference of preferences) preference.addEventListener("change", onChange);
  connection?.addEventListener("change", onChange);
  return () => {
    for (const preference of preferences) preference.removeEventListener("change", onChange);
    connection?.removeEventListener("change", onChange);
  };
}

function playbackViewport() {
  if (!window.matchMedia(motionQuery).matches || savesData()) return null;
  if (window.matchMedia(mobileHeroMedia).matches) return "mobile";
  if (window.matchMedia(desktopHeroMedia).matches) return "desktop";
  return null;
}

export function HeroBackgroundVideo({
  mobile,
  desktop,
}: {
  mobile: string;
  desktop: string;
}) {
  const viewport = useSyncExternalStore(subscribe, playbackViewport, () => null);
  const src = viewport === "mobile" ? mobile : viewport === "desktop" ? desktop : "";
  return src ? <HeroVideo key={src} src={src} /> : null;
}

function HeroVideo({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const cancelReveal = useRef<(() => void) | null>(null);
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => cancelReveal.current?.(), []);

  function revealFirstFrame(clip: HTMLVideoElement) {
    if (hasFrame || cancelReveal.current) return;

    function reveal() {
      cancelReveal.current = null;
      if (video.current === clip && !clip.error) setHasFrame(true);
    }

    if (typeof clip.requestVideoFrameCallback === "function") {
      const handle = clip.requestVideoFrameCallback(reveal);
      cancelReveal.current = () => clip.cancelVideoFrameCallback(handle);
    } else {
      // `playing` signals decoded data. Allow a paint before removing the poster.
      let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(reveal); });
      cancelReveal.current = () => cancelAnimationFrame(frame);
    }
  }

  if (failed) return null;

  return (
    <video
      ref={video}
      className="home-hero-video"
      aria-hidden="true"
      data-has-frame={hasFrame}
      src={src}
      muted
      autoPlay
      loop
      playsInline
      preload="none"
      onPlaying={(event) => revealFirstFrame(event.currentTarget)}
      onError={() => {
        cancelReveal.current?.();
        cancelReveal.current = null;
        setFailed(true);
      }}
    />
  );
}
