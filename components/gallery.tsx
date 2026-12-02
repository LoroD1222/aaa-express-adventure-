"use client";

import { useRef, useState } from "react";
import { Photo } from "./ui";

export function Gallery({
  images,
  labels,
  title = "Trip photo gallery",
}: {
  images: string[];
  labels: string[];
  title?: string;
}) {
  const [index, setIndex] = useState(0);
  const openButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const advance = (offset: number) =>
    setIndex((index + offset + images.length) % images.length);
  function close() {
    dialog.current?.close();
    openButton.current?.focus();
  }
  return (
    <div className="gallery">
      <div className="gallery-stage">
        <button
          className="gallery-open"
          ref={openButton}
          type="button"
          aria-label="Open photo gallery"
          onClick={() => dialog.current?.showModal()}
        >
          <Photo
            src={images[index]}
            alt={labels[index]}
            sizes="(max-width: 660px) 90vw, 45vw"
          />
        </button>
        {images.length > 1 && (
          <div className="gallery-controls">
            <span aria-live="polite">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              className="circle"
              aria-label="Previous photo"
              onClick={() => advance(-1)}
            >
              ←
            </button>
            <button
              type="button"
              className="circle"
              aria-label="Next photo"
              onClick={() => advance(1)}
            >
              →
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
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") advance(-1);
          if (event.key === "ArrowRight") advance(1);
        }}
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
          <div className="lightbox-photo">
            <Photo src={images[index]} alt={labels[index]} sizes="90vw" />
          </div>
          {images.length > 1 && (
            <div className="slider-controls">
              <button
                type="button"
                className="circle"
                aria-label="Previous gallery photo"
                onClick={() => advance(-1)}
              >
                ←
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
                →
              </button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
