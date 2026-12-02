"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dataConnection, reducedDataQuery, savesData } from "@/lib/browser-preferences";

const playbackQuery = "(max-width: 700px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const playback = window.matchMedia(playbackQuery);
  const reducedData = window.matchMedia(reducedDataQuery);
  const connection = dataConnection();
  playback.addEventListener("change", onChange);
  reducedData.addEventListener("change", onChange);
  connection?.addEventListener("change", onChange);
  return () => {
    playback.removeEventListener("change", onChange);
    reducedData.removeEventListener("change", onChange);
    connection?.removeEventListener("change", onChange);
  };
}

function canPlay() {
  return window.matchMedia(playbackQuery).matches && !savesData();
}

export function MobileHeroVideo({ src }: { src: string }) {
  const eligible = useSyncExternalStore(subscribe, canPlay, () => false);
  return eligible ? <HeroVideo key={src} src={src} /> : null;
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
