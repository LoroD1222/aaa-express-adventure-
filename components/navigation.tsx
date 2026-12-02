"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { asset, logo } from "@/lib/site";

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

export function Navigation() {
  const pathname = usePathname();
  const [menu, setMenu] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const lastDropdownToggle = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setMenu("");
    }
    const compact = window.matchMedia("(max-width: 960px)");
    function alignToViewport() {
      setMenu("");
      if (!compact.matches) dialog.current?.close();
    }
    document.addEventListener("pointerdown", closeOutside);
    compact.addEventListener("change", alignToViewport);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      compact.removeEventListener("change", alignToViewport);
    };
  }, []);
  function closeDrawer() {
    dialog.current?.close();
    trigger.current?.focus();
  }
  return (
    <header
      className="site-header"
      data-section="header"
      ref={header}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu) {
          setMenu("");
          lastDropdownToggle.current?.focus();
        }
      }}
    >
      <Brand eager />
      <nav
        className="desktop-nav"
        aria-label="Main navigation"
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu("");
        }}
      >
        {nav.map((item) => (
          <div className="nav-item" key={item.href} data-open={menu === item.href}>
            <Link
              prefetch={false}
              aria-current={
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "page"
                  : undefined
              }
              href={item.href}
              onClick={() => setMenu("")}
            >
              {item.label}
            </Link>
            {item.links && (
              <>
                <button
                  type="button"
                  className="nav-toggle"
                  aria-label={item.label + " menu"}
                  aria-expanded={menu === item.href}
                  aria-controls={"nav-" + item.href.slice(1)}
                  onClick={(event) => {
                    lastDropdownToggle.current = event.currentTarget;
                    setMenu(menu === item.href ? "" : item.href);
                  }}
                >
                  <span className="nav-chevron" aria-hidden="true" />
                </button>
                <ul
                  className="nav-popover"
                  id={"nav-" + item.href.slice(1)}
                  inert={menu !== item.href}
                  data-open={menu === item.href}
                >
                  {item.links.map(([label, href]) => (
                    <li key={href}>
                      <Link
                        prefetch={false}
                        href={href}
                        onClick={() => setMenu("")}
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
      <Link prefetch={false} className="action primary nav-cta" href="/inquiry">
        Plan my trip <span aria-hidden="true">↗</span>
      </Link>
      <button
        type="button"
        ref={trigger}
        className="mobile-toggle"
        aria-label="Open navigation"
        onClick={() => dialog.current?.showModal()}
      >
        <span className="mobile-menu-icon" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className="mobile-menu"
        aria-labelledby="menu-title"
        onClose={() => {
          if (trigger.current?.offsetWidth) trigger.current.focus();
        }}
        onClick={(event) => {
          if (event.target === dialog.current) closeDrawer();
        }}
      >
        <div className="drawer">
          <div className="drawer-header">
            <strong id="menu-title">Explore Tanzania</strong>
            <button
              type="button"
              className="circle"
              aria-label="Close navigation"
              onClick={closeDrawer}
            >
              ×
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            {nav.map((item) => (
              <div key={item.href}>
                <Link
                  prefetch={false}
                  href={item.href}
                  onClick={closeDrawer}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
                {item.links && (
                  <details>
                    <summary aria-label={item.label + " submenu"}>More</summary>
                    {item.links.map(([label, href]) => (
                      <Link
                        prefetch={false}
                        href={href}
                        key={href}
                        onClick={closeDrawer}
                      >
                        {label}
                      </Link>
                    ))}
                  </details>
                )}
              </div>
            ))}
          </nav>
          <Link
            prefetch={false}
            href="/inquiry"
            className="action primary"
            onClick={closeDrawer}
          >
            Plan my trip <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </dialog>
    </header>
  );
}
