"use client";

import dynamic from "next/dynamic";

const Form = dynamic(() => import("./form"), {
  ssr: false,
  loading: () => <div className="card min-h-96 text-muted">Loading the form…</div>,
});

export function FormLoader({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  return <Form turnstileSiteKey={turnstileSiteKey} />;
}
