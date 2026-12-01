import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/lib/auth";
import { devLoginEnabled } from "@/lib/dev-login";
import { safeNextPath } from "@/lib/safe-path";

const DEMO = {
  name: "Demo Member",
  email: "demo@saath.local",
  password: "local-demo-password",
};

export async function POST(request: NextRequest) {
  if (!devLoginEnabled) return new NextResponse(null, { status: 404 });

  // Refuse cross-site form posts.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return new NextResponse(null, { status: 403 });
  }

  const auth = getAuth();
  const credentials = { email: DEMO.email, password: DEMO.password };
  let response = await auth.api.signInEmail({ body: credentials, asResponse: true });
  if (!response.ok) {
    response = await auth.api.signUpEmail({ body: DEMO, asResponse: true });
  }
  if (!response.ok) return new NextResponse("Demo sign-in failed", { status: 500 });

  const next = safeNextPath(request.nextUrl.searchParams.get("next"));
  const redirect = new NextResponse(null, { status: 303, headers: { Location: next } });
  for (const cookie of response.headers.getSetCookie()) {
    redirect.headers.append("Set-Cookie", cookie);
  }
  return redirect;
}
