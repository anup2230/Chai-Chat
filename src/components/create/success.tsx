"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CreateResult } from "@/lib/biodata/create";

export function Success({ result, firstName, onAgain }: { result: CreateResult; firstName: string; onAgain: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState("");
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied("Link copied");
    } catch {
      setCopied("Press and hold the link above to copy it");
    }
  }

  return (
    <div className="card text-center">
      <p className="text-5xl" aria-hidden="true">🎉</p>
      <h1 ref={heading} tabIndex={-1} className="title mt-4 outline-none">You&rsquo;re in, {firstName}.</h1>

      {result.demo ? (
        <>
          <p role="note" className="mx-auto mt-5 max-w-md rounded-2xl bg-marigold/25 p-4 text-sm">
            <strong>Demo mode.</strong> No AI, Google Doc, email or invite was used. The file below arranges your own
            answers so you can check the layout.
          </p>
          <a href={result.url} className="btn btn-primary mt-6">Download demo biodata</a>
        </>
      ) : (
        <>
          <p className="mt-4 text-lg text-muted">Your biodata is ready. Read it through, then send it home.</p>
          <a href={result.url} target="_blank" rel="noreferrer" className="btn btn-primary mt-6">Open my biodata</a>
          <p className="mt-4 break-all rounded-2xl bg-cream px-4 py-3 text-sm">{result.url}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={copy} className="btn btn-secondary btn-small">Copy link</button>
            <a
              className="btn btn-secondary btn-small"
              href={`https://wa.me/?text=${encodeURIComponent(result.url)}`}
              target="_blank"
              rel="noreferrer"
            >
              Share on WhatsApp
            </a>
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm text-peacock">{copied}</p>
          <ul className="mx-auto mt-4 max-w-md space-y-2 text-sm text-muted">
            <li>
              {result.emailed.length > 0
                ? `Google is emailing the link to ${result.emailed.join(" and ")}.`
                : "We couldn't email the link, so save it now."}
            </li>
            <li>
              {result.onInviteList
                ? "You're on our invite list. Watch your inbox for events."
                : "We couldn't add you to the invite list just now. You can still book from the events page."}
            </li>
          </ul>
        </>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3 border-t border-line pt-6">
        <Link href="/events" className="btn btn-secondary btn-small">See events</Link>
        <Link href="/membership" className="btn btn-marigold btn-small">Become a member</Link>
        <button type="button" onClick={onAgain} className="cursor-pointer text-sm font-bold text-rani">Make another</button>
      </div>
    </div>
  );
}
