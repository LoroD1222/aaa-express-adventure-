"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export function useRail({ centerOnDesktop = false }: { centerOnDesktop?: boolean } = {}) {
  const rail = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [canScroll, setCanScroll] = useState(true);

  useLayoutEffect(() => {
    const element = rail.current;
    if (!element) return;
    if (centerOnDesktop && matchMedia("(min-width: 1021px)").matches && element.scrollLeft === 0) {
      element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
    }
    const update = () => setCanScroll(element.scrollWidth - element.clientWidth > 2);
    update();
    const sizing = new ResizeObserver(update);
    sizing.observe(element);
    return () => sizing.disconnect();
  }, [centerOnDesktop]);

  function scroll(target: number) {
    const element = rail.current;
    if (!element) return;
    element.scrollTo({
      left: target,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  function move(direction: -1 | 1) {
    const element = rail.current;
    if (!element) return;
    const [first, second] = element.children;
    if (!(first && second)) return;
    const step =
      second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const end = element.scrollWidth - element.clientWidth;
    if (end <= 2) return;
    const current = element.scrollLeft;
    if (direction === 1 && current >= end - 3) scroll(0);
    else if (direction === -1 && current <= 3) scroll(end);
    else scroll(Math.min(end, Math.max(0, current + step * direction)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft") move(-1);
    else if (event.key === "ArrowRight") move(1);
    else if (event.key === "Home") scroll(0);
    else if (event.key === "End") scroll(event.currentTarget.scrollWidth);
    else return;
    event.preventDefault();
  }

  function onScroll() {
    const element = rail.current;
    if (!element || !progress.current) return;
    const end = Math.max(1, element.scrollWidth - element.clientWidth);
    progress.current.style.setProperty(
      "--rail-position",
      String(element.scrollLeft / end),
    );
  }

  return { rail, progress, move, onKeyDown, onScroll, canScroll };
}
