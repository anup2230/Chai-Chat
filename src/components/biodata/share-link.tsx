"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function ShareLink({ path }: { path: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = `${origin}${path}`;
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch {
      setStatus("Select the link and copy it");
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor="share-url" className="sr-only">Private share link</label>
      <input id="share-url" className="input text-sm" readOnly value={url} onFocus={(e) => e.target.select()} />
      <div className="flex gap-2">
        <button type="button" onClick={copy} className="btn btn-secondary flex-1">Copy link</button>
        <a
          className="btn btn-secondary flex-1"
          href={`https://wa.me/?text=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
      </div>
      <p role="status" className="min-h-5 text-sm text-peacock">{status}</p>
    </div>
  );
}
