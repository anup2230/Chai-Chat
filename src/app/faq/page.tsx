import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/faq-list";
import { Page } from "@/components/page";
import { FAQ } from "@/lib/faq";

export const metadata: Metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <Page>
      <div className="shell max-w-3xl py-12">
        <p className="eyebrow">FAQ</p>
        <h1 className="title mt-3">Asking for a friend</h1>
        <div className="mt-8"><FaqList items={FAQ} /></div>
        <Link href="/create" className="btn btn-primary mt-10">Create my biodata</Link>
      </div>
    </Page>
  );
}
