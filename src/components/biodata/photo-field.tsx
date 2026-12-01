/* eslint-disable @next/next/no-img-element -- private photos are served by an authorised route */
"use client";

import { useState, useTransition } from "react";
import { removePhoto, savePhoto } from "@/lib/biodata/actions";

const MAX_EDGE = 1200;

/** Re-encodes in the browser: smaller uploads, and camera metadata such as GPS is dropped. */
async function downscale(file: File): Promise<Blob> {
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
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode failed"))), "image/jpeg", 0.86),
  );
}

export function PhotoField({
  version,
  onChange,
}: {
  version: number | null;
  onChange: (version: number | null) => void;
}) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function upload(file: File) {
    setError("");
    startTransition(async () => {
      let blob: Blob;
      try {
        blob = await downscale(file);
      } catch {
        setError("We couldn't read that image. Try a JPEG or PNG.");
        return;
      }
      const form = new FormData();
      form.set("photo", blob, "photo.jpg");
      try {
        const result = await savePhoto(form);
        if (result.error) setError(result.error);
        else onChange(result.version ?? null);
      } catch {
        setError("The upload failed. Check your connection and try again.");
      }
    });
  }

  return (
    <div className="mb-6 flex items-center gap-5 rounded-2xl border border-dashed border-line p-4">
      {version ? (
        <img src={`/api/photo?v=${version}`} alt="Your biodata photo" className="h-28 w-22 rounded-xl object-cover" />
      ) : (
        <div className="grid h-28 w-22 shrink-0 place-items-center rounded-xl bg-sand text-xs text-muted">No photo</div>
      )}
      <div>
        <label className="btn btn-secondary focus-within:outline-2 focus-within:outline-sindoor">
          {pending ? "Working…" : version ? "Change photo" : "Add a photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={pending}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = "";
            }}
          />
        </label>
        {version && (
          <button
            type="button"
            className="btn btn-quiet"
            disabled={pending}
            onClick={() => startTransition(async () => { await removePhoto(); onChange(null); })}
          >
            Remove
          </button>
        )}
        <p className="mt-2 text-sm text-muted">Optional. A clear, recent photo works best.</p>
        {error && <p role="alert" className="mt-1 text-sm text-sindoor">{error}</p>}
      </div>
    </div>
  );
}
