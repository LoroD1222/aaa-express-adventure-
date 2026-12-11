"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { asset, logo } from "@/lib/site";
import { Action, Arrow } from "./ui";

const nav = [
  {
    href: "/safaris",
    label: "Safaris",
    links: [
      ["All safaris", "/safaris"],
      ["Northern circuit", "/safaris?type=Northern%20circuit"],
      ["Southern circuit", "/safaris?type=Southern%20circuit"],
    ],
  },
  { href: "/kilimanjaro", label: "Kilimanjaro" },
  {
    href: "/destinations",
    label: "Destinations",
    links: [
      ["All destinations", "/destinations"],
      ["Serengeti", "/destinations/serengeti"],
      ["Ngorongoro Crater", "/destinations/ngorongoro"],
      ["Zanzibar", "/destinations/zanzibar"],
    ],
  },
  { href: "/day-trips", label: "Day trips" },
  { href: "/join-group", label: "Join Group" },
  { href: "/blog", label: "Blog" },
  {
    href: "/about",
    label: "About",
    links: [
      ["About us", "/about"],
      ["Our guides", "/about#guides"],
      ["Guest reviews", "/reviews"],
    ],
  },
];

type OpenMenu = { href: string; source: "hover" | "toggle" } | null;

export function Brand({
  eager = false,
  footer = false,
}: {
  eager?: boolean;
  footer?: boolean;
}) {
  return (
    <Link
      prefetch={false}
      className="brand"
      href="/"
      aria-label="AAA Express Adventure home"
    >
      <Image
        src={footer ? asset("96:1284", "logo", "png") : logo}
        width={footer ? 58 : 50}
        height={footer ? 64 : 50}
        alt=""
        loading={eager ? "eager" : "lazy"}
        sizes={footer ? "58px" : "50px"}
        unoptimized={footer}
      />
      <span>
        <strong>AAA Express</strong>
        <small>Adventure</small>
      </span>
    </Link>
  );
}

function MenuIcon() {
  return <span className="mobile-menu-icon" aria-hidden="true"><span /><span /><span /></span>;
}

function MobileNavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      <nav aria-label="Mobile navigation">
        {nav.map((item) => (
          <div key={item.href}>
            <Link prefetch={false} href={item.href} onClick={onNavigate} aria-current={pathname === item.href ? "page" : undefined}>
              {item.label}
            </Link>
            {item.links && (
              <details>
                <summary aria-label={item.label + " submenu"}>More</summary>
                {item.links.map(([label, href]) => (
                  <Link prefetch={false} href={href} key={href} onClick={onNavigate}>
                    {label}
                  </Link>
                ))}
              </details>
            )}
          </div>
        ))}
      </nav>
      <Link prefetch={false} href="/inquiry" className="action primary" onClick={onNavigate}>
        Plan my trip <Arrow diagonal />
      </Link>
    </>
  );
}

export function Navigation() {
  const pathname = usePathname();
  const drawerId = useId();
  const [menu, setMenu] = useState<OpenMenu>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const desktopNav = useRef<HTMLElement>(null);
  const hoverClose = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !desktopNav.current?.contains(event.target)
      ) {
        clearTimeout(hoverClose.current);
        setMenu(null);
      }
    }
    const compact = window.matchMedia("(max-width: 1100px)");
    function alignToViewport() {
      clearTimeout(hoverClose.current);
      setMenu(null);
      if (!compact.matches) dialog.current?.close();
    }
    document.addEventListener("pointerdown", closeOutside);
    compact.addEventListener("change", alignToViewport);
    return () => {
      clearTimeout(hoverClose.current);
      document.removeEventListener("pointerdown", closeOutside);
      compact.removeEventListener("change", alignToViewport);
    };
  }, []);
  const openHref = menu?.href;
  useEffect(() => {
    if (!openHref) return;
    function dismissMenu(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const item = desktopNav.current?.querySelector('.nav-item[data-open="true"]');
      if (item?.contains(document.activeElement)) {
        item.querySelector<HTMLButtonElement>(".nav-toggle")?.focus();
      }
      clearTimeout(hoverClose.current);
      setMenu(null);
    }
    document.addEventListener("keydown", dismissMenu);
    return () => document.removeEventListener("keydown", dismissMenu);
  }, [openHref]);
  function closeDrawer() {
    dialog.current?.close();
    trigger.current?.focus();
  }
  return (
    <header
      className="site-header"
      data-section="header"
    >
      <Brand eager />
      <nav
        className="desktop-nav"
        aria-label="Main navigation"
        ref={desktopNav}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            clearTimeout(hoverClose.current);
            setMenu(null);
          }
        }}
      >
        {nav.map((item) => (
          <div
            className="nav-item"
            key={item.href}
            data-open={openHref === item.href}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              clearTimeout(hoverClose.current);
              if (desktopNav.current?.querySelector(".nav-popover:focus-within")) return;
              setMenu((current) => {
                if (current?.href === item.href) return current;
                return item.links ? { href: item.href, source: "hover" } : null;
              });
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse" || !item.links) return;
              const group = event.currentTarget;
              clearTimeout(hoverClose.current);
              hoverClose.current = setTimeout(() => {
                if (group.querySelector(".nav-popover:focus-within")) return;
                setMenu((current) =>
                  current?.href === item.href && current.source === "hover" ? null : current,
                );
              }, 180);
            }}
          >
            <Link
              prefetch={false}
              aria-current={
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "page"
                  : undefined
              }
              href={item.href}
              onClick={() => setMenu(null)}
            >
              <span>{item.label}</span>
            </Link>
            {item.links && (
              <>
                <button
                  type="button"
                  className="nav-toggle"
                  aria-label={item.label + " menu"}
                  aria-expanded={openHref === item.href}
                  aria-controls={"nav-" + item.href.slice(1)}
                  onClick={(event) => {
                    const keyboardActivation = event.detail === 0;
                    clearTimeout(hoverClose.current);
                    setMenu((current) =>
                      current?.href === item.href &&
                      (current.source === "toggle" || keyboardActivation)
                        ? null
                        : { href: item.href, source: "toggle" },
                    );
                  }}
                >
                  <span className="nav-chevron" aria-hidden="true" />
                </button>
                <ul
                  className="nav-popover"
                  id={"nav-" + item.href.slice(1)}
                  inert={openHref !== item.href}
                  data-open={openHref === item.href}
                >
                  {item.links.map(([label, href]) => (
                    <li key={href}>
                      <Link
                        prefetch={false}
                        href={href}
                        onClick={() => setMenu(null)}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ))}
      </nav>
      <Action className="nav-cta" href="/inquiry">Plan my trip</Action>
      <button
        type="button"
        ref={trigger}
        className="mobile-toggle"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-controls={drawerId}
        aria-expanded={drawerOpen}
        onClick={() => {
          dialog.current?.showModal();
          setDrawerOpen(true);
        }}
      >
        <MenuIcon />
      </button>
      <dialog
        ref={dialog}
        id={drawerId}
        className="mobile-menu"
        aria-labelledby={drawerId + "-title"}
        onClose={() => {
          setDrawerOpen(false);
          if (trigger.current?.offsetWidth) trigger.current.focus();
        }}
        onClick={(event) => {
          if (event.target === dialog.current) closeDrawer();
        }}
      >
        <div className="drawer">
          <div className="drawer-header">
            <strong id={drawerId + "-title"}>Explore Tanzania</strong>
            <button
              type="button"
              className="circle drawer-close"
              aria-label="Close navigation"
              onClick={closeDrawer}
            >
              <MenuIcon />
            </button>
          </div>
          <MobileNavLinks pathname={pathname} onNavigate={closeDrawer} />
        </div>
      </dialog>
      <noscript>
        <details className="mobile-nav-fallback">
          <summary>Menu</summary>
          <div className="drawer"><MobileNavLinks pathname={pathname} /></div>
        </details>
      </noscript>
    </header>
  );
}
