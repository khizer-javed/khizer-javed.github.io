"use client";

import { useEffect, useRef, useState } from "react";

const labels = ["Copy", "Copied", "Selected"] as const;

/** Copies the address. If the browser refuses, it selects the address, ready for the visitor to copy. */
export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState<(typeof labels)[number]>("Copy");
  const address = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      getSelection()?.selectAllChildren(address.current!);
      setLabel("Selected");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Copy"), 2500);
  };

  return (
    <button type="button" onClick={copy} className="copy-email magnet">
      <span ref={address} className="select-text">
        {email}
      </span>
      {/* All three words share one place, so the button keeps its width. */}
      <span className="copy-label">
        {labels.map((l) => (
          <span key={l} aria-hidden={l !== label} data-on={l === label || undefined}>
            {l}
          </span>
        ))}
      </span>
      <span role="status" className="sr-only">
        {label === "Copy" ? "" : label === "Copied" ? "Email address copied" : "Email address selected"}
      </span>
    </button>
  );
}
