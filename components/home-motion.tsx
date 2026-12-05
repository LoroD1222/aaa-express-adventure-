"use client";

import { useEffect } from "react";
import { dataConnection, reducedDataQuery, savesData } from "@/lib/browser-preferences";

const revealTargets = [
  ".planner-layout",
  ".home-about-row > *",
  ".home-about .facts-grid > a",
  ".home-bento > .tile",
  ".guides-feature .guide-card",
].join(", ");

export function HomeMotion() {
  useEffect(() => {
    const page = document.getElementById("main");
    const hero = page?.querySelector<HTMLElement>(".home-hero");
    if (!page || !hero) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduceData = window.matchMedia(reducedDataQuery);
    const connection = dataConnection();
    const settleHero = () => { hero.dataset.heroSettled = ""; };
    const canAnimate = () => !reduceMotion.matches && !savesData();
    if (!canAnimate() || hero.querySelector(":focus-visible")) settleHero();

    const targets = [...page.querySelectorAll<HTMLElement>(revealTargets)];
    const observer = canAnimate() && "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          const siblingCounts = new Map<Element, number>();
          for (const { target, isIntersecting } of entries) {
            if (!(target instanceof HTMLElement) || !target.parentElement || !isIntersecting) continue;
            const index = siblingCounts.get(target.parentElement) ?? 0;
            target.style.setProperty("--reveal-delay", `${Math.min(index, 2) * 140}ms`);
            target.dataset.scrollReveal = "entered";
            siblingCounts.set(target.parentElement, index + 1);
            observer?.unobserve(target);
          }
        }, { rootMargin: "0px 0px -40px 0px", threshold: 0.05 })
      : null;

    if (observer) {
      for (const target of targets) {
        // Leave sections already on screen alone, including deep links and restored scroll.
        if (target.getBoundingClientRect().top < window.innerHeight || target.matches(":focus-within")) continue;
        target.dataset.scrollReveal = "pending";
        observer.observe(target);
      }
    }

    function revealFocused(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      if (hero?.contains(event.target) && event.target.matches(":focus-visible")) settleHero();
      const target = event.target.closest<HTMLElement>("[data-scroll-reveal]");
      if (target) {
        target.dataset.scrollReveal = "settled";
        observer?.unobserve(target);
      }
    }

    function settleOnAction(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("a, button, summary")) settleHero();
    }

    function settleOnNavigationHover(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.target instanceof Element && event.target.closest(".nav-item")) {
        settleHero();
      }
    }

    function settleMotion() {
      if (canAnimate()) return;
      settleHero();
      observer?.disconnect();
      for (const target of targets) target.dataset.scrollReveal = "settled";
    }

    page.addEventListener("focusin", revealFocused);
    hero.addEventListener("click", settleOnAction, true);
    hero.addEventListener("pointerover", settleOnNavigationHover, true);
    reduceMotion.addEventListener("change", settleMotion);
    reduceData.addEventListener("change", settleMotion);
    connection?.addEventListener("change", settleMotion);
    return () => {
      observer?.disconnect();
      page.removeEventListener("focusin", revealFocused);
      hero.removeEventListener("click", settleOnAction, true);
      hero.removeEventListener("pointerover", settleOnNavigationHover, true);
      reduceMotion.removeEventListener("change", settleMotion);
      reduceData.removeEventListener("change", settleMotion);
      connection?.removeEventListener("change", settleMotion);
      for (const target of targets) {
        delete target.dataset.scrollReveal;
        target.style.removeProperty("--reveal-delay");
      }
    };
  }, []);

  return null;
}
