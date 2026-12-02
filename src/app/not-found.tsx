import Link from "next/link";
import { Wordmark } from "@/components/site-header";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-5 py-24 text-center">
      <div>
        <Wordmark className="justify-center" />
        <h1 className="title mt-10">This page isn&rsquo;t here</h1>
        <p className="mt-3 text-muted">The address may be wrong.</p>
        <Link href="/" className="btn btn-primary mt-8">Go home</Link>
      </div>
    </main>
  );
}
