"use client";

import { useRef, useState } from "react";

export type GalleryItem = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

const control =
  "grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/30 focus-visible:outline-white";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Gallery({ items, name }: { items: GalleryItem[]; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [opened, setOpened] = useState(false);
  const item = items[current];

  const open = (i: number) => {
    setCurrent(i);
    setOpened(true);
    dialog.current?.showModal();
  };
  const step = (by: number) => setCurrent((c) => (c + by + items.length) % items.length);
  // With an odd number of screenshots the first one takes the full width.
  const isWide = (i: number) => i === 0 && items.length % 2 === 1;
  // All thumbnails share the flattest shape, so captions line up. The lightbox shows the full image.
  const aspectRatio = Math.max(...items.map((g) => g.width / g.height));

  return (
    <>
      <ul className="grid items-start gap-x-8 gap-y-12 md:grid-cols-2">
        {items.map((g, i) => (
          <li key={g.src} data-enter="lift" className={isWide(i) ? "md:col-span-2" : ""}>
            <figure>
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`Enlarge screenshot: ${g.alt}`}
                className="block w-full cursor-zoom-in rounded-xl"
              >
                <img
                  loading="lazy"
                  decoding="async"
                  sizes={
                    isWide(i)
                      ? "(min-width: 1248px) 1168px, 92vw"
                      : "(min-width: 1248px) 568px, (min-width: 768px) 46vw, 92vw"
                  }
                  srcSet={g.srcSet}
                  src={g.src}
                  width={g.width}
                  height={g.height}
                  alt={g.alt}
                  style={{ aspectRatio }}
                  className="h-auto w-full rounded-xl object-cover object-top shadow-shot transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
                />
              </button>
              <figcaption className="mt-4 text-muted">{g.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`${name} screenshots`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#0b0f0e] p-4 text-white sm:p-6"
      >
        <div className="flex h-full flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite">
              {current + 1} of {items.length}
            </p>
            <button type="button" className={control} onClick={() => dialog.current?.close()} aria-label="Close">
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>
          </div>
          {/* On phones the image keeps its full height and pans sideways, so the text in it stays readable. */}
          <div key={item.src} className="min-h-0 flex-1 overflow-auto max-sm:-mx-4">
            {opened && (
              <img
                src={item.src}
                width={item.width}
                height={item.height}
                alt={item.alt}
                className="h-full w-auto max-w-none sm:w-full sm:object-contain"
              />
            )}
          </div>
          <div className="flex items-center justify-between gap-4">
            <button type="button" className={control} onClick={() => step(-1)} aria-label="Previous screenshot">
              <Icon d="M15 5l-7 7 7 7" />
            </button>
            <p className="text-center">{item.caption}</p>
            <button type="button" className={control} onClick={() => step(1)} aria-label="Next screenshot">
              <Icon d="M9 5l7 7-7 7" />
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
