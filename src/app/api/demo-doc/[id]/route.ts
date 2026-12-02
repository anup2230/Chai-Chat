import { getMode } from "@/lib/biodata/config";
import { readDemoDocument } from "@/lib/biodata/demo";

/** Downloads a locally generated biodata. Exists only in demo mode, never in production. */
export async function GET(_request: Request, { params }: RouteContext<"/api/demo-doc/[id]">) {
  const file = getMode() === "demo" ? await readDemoDocument((await params).id) : null;
  if (!file) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="biodata-demo.docx"',
      "Cache-Control": "private, no-store",
    },
  });
}
