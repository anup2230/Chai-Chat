"use client";

export function PrintButton({ className = "btn btn-primary w-full" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      Download PDF
    </button>
  );
}
