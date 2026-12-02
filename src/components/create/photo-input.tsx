/* eslint-disable @next/next/no-img-element -- previews a file that exists only in the browser */
"use client";

import { useEffect, useRef, useState } from "react";

const MAX_EDGE = 1000;

/** Re-encodes in the browser: a smaller upload, and camera metadata such as GPS is dropped. */
async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode failed"))), "image/jpeg", 0.85),
  );
}

export function PhotoInput({ photo, onChange }: { photo: Blob | null; onChange: (photo: Blob | null) => void }) {
  const [error, setError] = useState("");
  const preview = useRef<HTMLImageElement>(null);

  // The URL is made and released together, so it is never used after being revoked.
  useEffect(() => {
    if (!photo || !preview.current) return;
    const url = URL.createObjectURL(photo);
    preview.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  return (
    <div className="mb-6 flex items-center gap-5 rounded-3xl border-2 border-dashed border-line p-4">
      {photo ? (
        <img ref={preview} alt="Your chosen photo" className="h-28 w-24 rounded-2xl object-cover" />
      ) : (
        <div className="grid h-28 w-24 shrink-0 place-items-center rounded-2xl bg-blush text-3xl" aria-hidden="true">📷</div>
      )}
      <div>
        <label className="btn btn-secondary btn-small focus-within:outline-3 focus-within:outline-peacock">
          {photo ? "Change photo" : "Add a photo"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              setError("");
              try {
                onChange(await toJpeg(file));
              } catch {
                setError("We couldn't read that image. Try a JPEG or PNG.");
              }
            }}
          />
        </label>
        {photo && (
          <button type="button" className="ml-3 cursor-pointer text-sm font-bold text-rani" onClick={() => onChange(null)}>
            Remove
          </button>
        )}
        <p className="mt-2 text-sm text-muted">Recommended. A clear, recent photo of just you.</p>
        {error && <p role="alert" className="mt-1 text-sm font-bold text-rani">{error}</p>}
      </div>
    </div>
  );
}
