"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";
import { Arrow, Photo } from "./ui";

export function Gallery({
  images,
  labels,
  title = "Trip photo gallery",
  showBrowseHint = false,
}: {
  images: string[];
  labels: string[];
  title?: string;
  showBrowseHint?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const openButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const advance = (offset: number) =>
    setIndex((current) => (current + offset + images.length) % images.length);

  function startSwipe(event: PointerEvent) {
    swiped.current = false;
    if (event.pointerType === "touch" && images.length > 1) {
      gesture.current = { x: event.clientX, y: event.clientY };
    }
  }
  function endSwipe(event: PointerEvent) {
    const start = gesture.current;
    gesture.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
    swiped.current = true;
    advance(dx < 0 ? 1 : -1);
  }
  const gestures = {
    onPointerDown: startSwipe,
    onPointerUp: endSwipe,
    onPointerCancel: () => {
      gesture.current = null;
    },
  };

  function onKeyboard(event: KeyboardEvent) {
    if (images.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key))
      return;
    event.preventDefault();
    advance(event.key === "ArrowRight" ? 1 : -1);
  }

  function fadeIn(event: SyntheticEvent<HTMLImageElement>) {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      event.currentTarget.animate([{ opacity: 0.75 }, { opacity: 1 }], 170);
  }
  function close() {
    dialog.current?.close();
  }
  return (
    <div className="gallery">
      <div className="gallery-stage" onKeyDown={onKeyboard} {...gestures}>
        <button
          className="gallery-open"
          ref={openButton}
          type="button"
          aria-label="Open photo gallery"
          onClick={() => {
            if (!swiped.current) dialog.current?.showModal();
            swiped.current = false;
          }}
        >
          <Photo
            src={images[index]}
            alt={labels[index]}
            sizes="(max-width: 660px) 90vw, 45vw"
            onLoad={fadeIn}
          />
        </button>
        {images.length > 1 && (
          <div className="gallery-controls">
            <span aria-live="polite">
              {index + 1} / {images.length}
              {showBrowseHint && <small aria-hidden="true">Browse photos</small>}
            </span>
            <button
              type="button"
              className="circle"
              aria-label="Previous photo"
              onClick={() => advance(-1)}
            >
              <Arrow back />
            </button>
            <button
              type="button"
              className="circle"
              aria-label="Next photo"
              onClick={() => advance(1)}
            >
              <Arrow />
            </button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((src, i) => (
            <button
              type="button"
              key={src}
              aria-label={"Show photo " + (i + 1) + ": " + labels[i]}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <Photo src={src} alt="" sizes="140px" />
            </button>
          ))}
        </div>
      )}
      <dialog
        className="lightbox"
        aria-label={title}
        ref={dialog}
        onKeyDown={onKeyboard}
        onClose={() => openButton.current?.focus()}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        <div className="lightbox-inner">
          <button
            type="button"
            className="circle lightbox-close"
            aria-label="Close photo gallery"
            onClick={close}
          >
            ×
          </button>
          <div className="lightbox-photo" {...gestures}>
            <Photo
              src={images[index]}
              alt={labels[index]}
              sizes="90vw"
              onLoad={fadeIn}
            />
          </div>
          {images.length > 1 && (
            <div className="slider-controls">
              <button
                type="button"
                className="circle"
                aria-label="Previous gallery photo"
                onClick={() => advance(-1)}
              >
                <Arrow back />
              </button>
              <span aria-live="polite">
                {index + 1} / {images.length}
              </span>
              <button
                type="button"
                className="circle"
                aria-label="Next gallery photo"
                onClick={() => advance(1)}
              >
                <Arrow />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
