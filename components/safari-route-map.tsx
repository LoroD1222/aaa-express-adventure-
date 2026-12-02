"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState, type MouseEventHandler } from "react";
import type { FeatureCollection } from "geojson";
import type { ItineraryStop } from "@/lib/itinerary";

type MapControls = {
  select: (index: number, showPopup: boolean) => void;
  reset: () => void;
  setPanning: (enabled: boolean) => void;
};

// Ported from Golden Dream's SafariRouteMap. Keep the route and map available even if base tiles fail.
export function SafariRouteMap({ stops, selection, onSelect, onExplore, expanded = false, fullRoute }: {
  stops: ItineraryStop[];
  selection: { index: number; openPopup: boolean };
  onSelect: (index: number) => void;
  onExplore: (index: number) => void;
  expanded?: boolean;
  fullRoute?: { id: string; onOpen: MouseEventHandler<HTMLButtonElement> };
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const controls = useRef<MapControls | null>(null);
  const currentSelection = useRef(selection);
  const callbacks = useRef({ onSelect, onExplore });
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);
  const [panning, setPanningSelected] = useState(false);

  useEffect(() => { callbacks.current = { onSelect, onExplore }; }, [onSelect, onExplore]);

  useEffect(() => {
    if (!canvas.current || stops.length === 0) return;
    const surface = canvas.current;
    const abort = new AbortController();
    let cleanup: (() => void) | undefined;

    async function mount() {
      const L = await import("leaflet");
      if (abort.signal.aborted) return;
      const coordinates = stops.map(({ point }) => L.latLng(point[0], point[1]));
      const touchPointer = window.matchMedia("(pointer: coarse)");
      const instance = L.map(surface, {
        scrollWheelZoom: false,
        dragging: !touchPointer.matches,
        touchZoom: !touchPointer.matches,
        attributionControl: true,
        zoomControl: true,
        minZoom: 4,
        maxZoom: 17,
      });
      function setPanning(enabled: boolean) {
        if (enabled) {
          instance.dragging.enable();
          instance.touchZoom.enable();
        } else {
          instance.dragging.disable();
          instance.touchZoom.disable();
        }
      }
      function updatePointer() {
        setPanning(!touchPointer.matches);
        setPanningSelected(false);
      }
      const resize = new ResizeObserver(() => instance.invalidateSize({ animate: false, pan: false }));
      cleanup = () => {
        resize.disconnect();
        touchPointer.removeEventListener("change", updatePointer);
        instance.remove();
      };
      touchPointer.addEventListener("change", updatePointer);
      resize.observe(surface);
      const style = getComputedStyle(surface);
      const forest = style.getPropertyValue("--forest").trim();
      const cream = style.getPropertyValue("--cream").trim();
      const sage = style.getPropertyValue("--sage").trim();
      instance.createPane("local-geography").style.zIndex = "190";
      const attribution = '<a href="https://www.naturalearthdata.com/">Natural Earth</a>';
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom: 17,
        referrerPolicy: "strict-origin",
      });
      let tilesLoaded = false;
      tiles.on("tileload", () => {
        if (!tilesLoaded) setOffline(false);
        tilesLoaded = true;
      });
      tiles.on("tileerror", () => { if (!tilesLoaded) setOffline(true); });
      tiles.addTo(instance);
      void fetch("/itinerary-assets/east-africa.geojson", { signal: abort.signal })
        .then(async (response) => response.ok ? await response.json() as FeatureCollection : null)
        .then((data) => {
          if (data && !abort.signal.aborted) {
            L.geoJSON(data, {
              pane: "local-geography", interactive: false, attribution,
              style: (feature) => feature?.properties?.water
                ? { stroke: false, fillColor: sage, fillOpacity: 0.52 }
                : { color: sage, weight: 1, fillColor: cream, fillOpacity: 1 },
            }).addTo(instance).bringToFront();
          }
        }).catch(() => undefined);

      if (coordinates.length > 1) {
        L.polyline(coordinates, {
          className: "itinerary-map-route",
          color: forest,
          weight: expanded ? 6 : 3,
          dashArray: expanded ? "12 10" : "7 8",
          lineCap: "round",
          interactive: false,
        }).addTo(instance);
      }
      const visitsByPoint = new Map<string, number[]>();
      coordinates.forEach((point, index) => {
        const key = point.toString();
        const visits = visitsByPoint.get(key);
        if (visits) visits.push(index);
        else visitsByPoint.set(key, [index]);
      });
      const pinSize = expanded ? 32 : 30;
      // Spread repeat-visit icons in the larger view while keeping each marker at its route coordinate.
      const offsets = coordinates.map((point, index) => {
        if (!expanded) return 0;
        const visits = visitsByPoint.get(point.toString())!;
        return (visits.indexOf(index) - (visits.length - 1) / 2) * (pinSize + 4);
      });
      const routeBounds = L.latLngBounds(coordinates);
      function reset() {
        instance.closePopup();
        instance.fitBounds(routeBounds, {
          padding: expanded ? [Math.max(...offsets.map(Math.abs)) + 26, 32] : [28, 28],
          maxZoom: coordinates.length === 1 ? 12 : 13,
          animate: false,
        });
      }
      reset();
      const popup = L.popup({
        maxWidth: 235,
        minWidth: 135,
        offset: [0, -14],
        autoPanPadding: expanded ? [12, 12] : [5, 5],
        autoPanPaddingTopLeft: expanded ? [62, 12] : undefined,
      });
      const visits = expanded ? coordinates.map((_, index) => [index]) : [...visitsByPoint.values()];
      const markerGroups = visits.map((indices) => {
        const index = indices[0];
        const number = document.createElement("span");
        number.setAttribute("aria-hidden", "true");
        const marker = L.marker(coordinates[index], {
          icon: L.divIcon({
            className: "itinerary-pin",
            iconSize: [pinSize, pinSize],
            iconAnchor: [pinSize / 2 - offsets[index], pinSize / 2],
            html: number,
          }),
          keyboard: true,
          title: stops[index].name,
        }).addTo(instance);
        const selectMarker = () => {
          const active = currentSelection.current.index;
          callbacks.current.onSelect(indices.includes(active) ? active : index);
        };
        marker.on("click", selectMarker);
        marker.getElement()?.addEventListener("keydown", (event) => {
          if (event.key === " ") {
            event.preventDefault();
            selectMarker();
          }
        });
        return { marker, number, indices };
      });

      function showStop(index: number, showPopup: boolean) {
        const stop = stops[index];
        if (!stop) return;
        // Return stops can share a pin with the departure. Show the actual selected visit.
        for (const { marker, number, indices } of markerGroups) {
          const element = marker.getElement();
          const selected = indices.includes(index);
          const markerIndex = selected ? index : indices[0];
          number.textContent = String(markerIndex + 1);
          marker.setZIndexOffset(selected ? 1000 : 0);
          if (element) {
            const visit = stops[markerIndex];
            const name = expanded ? visit.name + ", " + visit.label : visit.name;
            element.classList.toggle("is-active", selected);
            element.title = name;
            element.setAttribute("aria-label", "Map stop " + (markerIndex + 1) + ": " + name);
            if (expanded) element.setAttribute("aria-pressed", String(selected));
          }
        }
        if (!showPopup) {
          instance.closePopup();
          return;
        }
        const content = document.createElement("div");
        const title = document.createElement("strong");
        const description = document.createElement("p");
        const action = document.createElement("button");
        title.textContent = stop.name;
        description.textContent = stop.description;
        action.type = "button";
        action.textContent = "Explore this stop →";
        action.addEventListener("click", () => {
          instance.closePopup();
          callbacks.current.onExplore(index);
        });
        if (expanded) {
          const day = document.createElement("small");
          day.className = "itinerary-popup-day";
          day.textContent = stop.label;
          content.append(day);
          const iconCenter = instance.latLngToContainerPoint(coordinates[index]).add([offsets[index], 0]);
          instance.panInside(instance.containerPointToLatLng(iconCenter), { padding: [26, 26], animate: false });
          popup.options.maxWidth = Math.min(240, surface.clientWidth - 118);
          popup.options.offset = L.point(offsets[index], -pinSize / 2);
        }
        content.append(title, description, action);
        popup.setLatLng(coordinates[index]).setContent(content).openOn(instance);
      }

      controls.current = { select: showStop, reset, setPanning };
      showStop(currentSelection.current.index, currentSelection.current.openPopup);
      setReady(true);
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      observer.disconnect();
      void mount().catch(() => { if (!abort.signal.aborted) setOffline(true); });
    }, { rootMargin: "120px" });
    observer.observe(surface);
    return () => {
      abort.abort();
      observer.disconnect();
      controls.current = null;
      cleanup?.();
    };
  }, [stops, expanded]);

  useEffect(() => {
    currentSelection.current = selection;
    controls.current?.select(selection.index, selection.openPopup);
  }, [selection]);

  return (
    <div className="itinerary-map-shell" data-map-ready={ready} data-local-map={offline && ready}>
      <div ref={canvas} className="itinerary-map-canvas" role="region" aria-label="Interactive trip route map" />
      {ready && (
        <div className="itinerary-map-controls">
          <button type="button" className="itinerary-map-pan" aria-pressed={panning} onClick={() => {
            controls.current?.setPanning(!panning);
            setPanningSelected(!panning);
          }}>
            Pan map
          </button>
          <button
            type="button"
            aria-haspopup={fullRoute ? "dialog" : undefined}
            aria-controls={fullRoute?.id}
            onClick={fullRoute?.onOpen ?? (() => controls.current?.reset())}
          >
            {fullRoute ? "Show full route" : "Reset view"}
          </button>
        </div>
      )}
      {offline && !ready && <p className="itinerary-map-unavailable" role="status">Map unavailable. The route stops are listed below.</p>}
    </div>
  );
}
