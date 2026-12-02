"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { callingRegions, type CallingRegion } from "@/lib/calling-codes";

function searchText(value: string) {
  return value.toLocaleLowerCase("en").normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function CountryFlag({ region }: { region: CallingRegion["region"] }) {
  const x = (region.charCodeAt(1) - 65) * 24;
  const y = (region.charCodeAt(0) - 65) * 16;
  return (
    <span
      className="calling-code-flag"
      aria-hidden="true"
      style={{ backgroundPosition: `-${x}px -${y}px` }}
    />
  );
}

export function CallingCodePicker({ value, onChange }: {
  value?: CallingRegion;
  onChange: (region?: CallingRegion) => void;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const term = searchText(query.trim());
  const regions = term
    ? callingRegions.filter(({ region, name, code }) =>
        searchText(name).includes(term) || code.includes(term) || region.toLowerCase() === term,
      )
    : callingRegions;
  const activeRegion = regions[activeIndex];
  const activeId = activeRegion ? id + "-" + activeRegion.region : undefined;

  useEffect(() => {
    if (!open) return;
    search.current?.focus();

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    if (open && activeId) {
      document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeId]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function choose(region?: CallingRegion) {
    onChange(region);
    close();
  }

  function searchKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      if (activeRegion) choose(activeRegion);
    }
    if (regions.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) => Math.max(0, Math.min(regions.length - 1, index + direction)));
    }
  }

  return (
    <div
      className="calling-code"
      ref={root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
    >
      <span className="calling-code-label">Calling code</span>
      <button
        ref={button}
        type="button"
        className="calling-code-trigger"
        aria-label={value ? `Calling code, ${value.name} ${value.code}` : "Calling code, select code"}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? id + "-panel" : undefined}
        onClick={() => {
          if (open) {
            close();
            return;
          }
          setQuery("");
          setActiveIndex(Math.max(0, callingRegions.findIndex(({ region }) => region === value?.region)));
          setOpen(true);
        }}
      >
        {value && <CountryFlag region={value.region} />}
        <span>{value?.code ?? "Select code"}</span>
        <span className="nav-chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="calling-code-panel" id={id + "-panel"} role="dialog" aria-label="Choose a calling code">
          <div className="calling-code-search">
            <input
              ref={search}
              type="search"
              role="combobox"
              aria-label="Search country or calling code"
              placeholder="Search country or code"
              aria-expanded="true"
              aria-controls={id + "-list"}
              aria-activedescendant={activeId}
              aria-autocomplete="list"
              autoComplete="off"
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                setActiveIndex(0);
              }}
              onKeyDown={searchKeys}
            />
            {value && (
              <button type="button" aria-label="Clear calling code" onClick={() => choose()}>×</button>
            )}
          </div>
          <ul className="calling-code-list" id={id + "-list"} role="listbox" aria-label="Country calling codes">
            {regions.map((region, index) => (
              <li
                id={id + "-" + region.region}
                key={region.region}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(region)}
              >
                <CountryFlag region={region.region} />
                <span>{region.name}</span>
                <strong>{region.code}</strong>
              </li>
            ))}
          </ul>
          {regions.length === 0 && <p className="calling-code-empty" role="status">No matching countries.</p>}
        </div>
      )}
    </div>
  );
}
