import { inflateRawSync } from "node:zlib";
import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBiodata } from "@/lib/biodata/create";
import { buildDocument } from "@/lib/biodata/document";
import { writeProse } from "@/lib/biodata/prose";
import { PROFILE } from "./fixtures";

const PROSE = { about: "I write software and sing on weekends.", lookingFor: "Someone warm and grounded." };

/** Reads one file out of a .docx (a zip archive) using its central directory. */
export function unzipEntry(zip: Buffer, name: string): string {
  let at = zip.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  while (at >= 0 && zip.readUInt32LE(at) === 0x02014b50) {
    const [method, size, nameLength] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28)];
    const header = zip.readUInt32LE(at + 42);
    if (zip.subarray(at + 46, at + 46 + nameLength).toString() === name) {
      const start = header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28);
      const data = zip.subarray(start, start + size);
      return (method === 8 ? inflateRawSync(data) : data).toString();
    }
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error(`${name} not found`);
}

describe("buildDocument", () => {
  it("contains the prose and the typed facts", async () => {
    const xml = unzipEntry(await buildDocument(PROFILE, PROSE, null), "word/document.xml");
    for (const text of ["Meera Iyer", "About me", PROSE.about, "Looking for", "Bharadwaja", "July 21, 1995", "meera@example.com", "श्री गणेशाय"]) {
      expect(xml).toContain(text);
    }
    expect(xml).not.toContain("mum@example.com");
  });

  it("escapes markup and drops characters that would corrupt the file", async () => {
    const xml = unzipEntry(
      await buildDocument({ ...PROFILE, firstName: "A<b>&\u0001" }, PROSE, null),
      "word/document.xml",
    );
    expect(xml).toContain("A&lt;b&gt;&amp;");
    expect(xml).not.toContain("\u0001");
  });

  it("uses the first name when a parent wrote it", async () => {
    const xml = unzipEntry(await buildDocument({ ...PROFILE, fillingAs: "A parent, with their permission" }, PROSE, null), "word/document.xml");
    expect(xml).toContain("About Meera");
  });
});

const message = (overrides: object = {}) => ({
  id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5",
  content: [{ type: "text", text: JSON.stringify(PROSE) }],
  stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 }, ...overrides,
});
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const clientReplying = (body: unknown, seen?: (url: string, init: RequestInit) => void) =>
  new Anthropic({
    apiKey: "test",
    maxRetries: 0,
    fetch: async (url, init) => {
      seen?.(String(url), init!);
      return json(body);
    },
  });

describe("writeProse", () => {
  it("asks for structured output with fallbacks on the chosen model", async () => {
    let request: { url: string; body: Record<string, unknown>; headers: Headers } | undefined;
    const client = clientReplying(message(), (url, init) => {
      request = { url, body: JSON.parse(String(init.body)), headers: new Headers(init.headers) };
    });
    expect(await writeProse(PROFILE, client)).toEqual(PROSE);
    expect(request!.url).toContain("/v1/messages");
    expect(request!.body).toMatchObject({
      model: "claude-opus-5-5",
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema" } },
    });
    expect(request!.headers.get("anthropic-beta")).toContain("server-side-fallback-2026-07-01");
    expect(request!.body).not.toHaveProperty("temperature");
  });

  it.each([
    ["a refusal", { stop_reason: "refusal", content: [] }],
    ["a cut-off reply", { stop_reason: "max_tokens" }],
    ["empty text", { content: [{ type: "text", text: '{"about":" ","lookingFor":"x"}' }] }],
  ])("fails on %s", async (_label, overrides) => {
    await expect(writeProse(PROFILE, clientReplying(message(overrides)))).rejects.toThrow();
  });
});

describe("createBiodata (live)", () => {
  type Call = { method: string; url: string; body: string };
  let calls: Call[];
  let failing: (call: Call) => boolean;

  beforeEach(() => {
    calls = [];
    failing = () => false;
    vi.stubEnv("ANTHROPIC_API_KEY", "test");
    vi.stubEnv("GOOGLE_CLIENT_ID", "cid");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    vi.stubEnv("GOOGLE_REFRESH_TOKEN", `refresh-${Math.random()}`);
    vi.stubEnv("GOOGLE_DRIVE_FOLDER_ID", "folder-1");
    vi.stubEnv("LUMA_API_KEY", "luma-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (input: string | URL, init: RequestInit = {}) => {
      const body = init.body instanceof Uint8Array ? Buffer.from(init.body).toString() : String(init.body ?? "");
      const call = { method: init.method ?? "GET", url: String(input), body };
      calls.push(call);
      if (failing(call)) return json({ error: "no" }, 400);
      if (call.url.includes("anthropic.com")) return json(message());
      if (call.url.includes("oauth2")) return json({ access_token: "access", expires_in: 3600 });
      if (call.url.includes("/upload/drive")) return json({ id: "doc-1", webViewLink: "https://docs.google.com/document/d/doc-1/edit" });
      if (call.url.endsWith("/contact-tags/list")) return json({ entries: [{ name: "chaichat" }], has_more: false });
      return json({});
    });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const permissions = () => calls.filter((c) => c.url.includes("/permissions"));

  it("writes, uploads, shares, emails and adds to the invite list", async () => {
    const result = await createBiodata(PROFILE, null, "live");
    expect(result).toEqual({
      url: "https://docs.google.com/document/d/doc-1/edit",
      demo: false,
      emailed: ["meera@example.com", "mum@example.com"],
      onInviteList: true,
    });

    const upload = calls.find((c) => c.url.includes("/upload/drive"))!;
    expect(upload.url).toContain("uploadType=multipart");
    expect(upload.body).toContain('"mimeType":"application/vnd.google-apps.document"');
    expect(upload.body).toContain('"parents":["folder-1"]');
    expect(upload.body).toContain('"name":"Meera Iyer - Biodata"');

    expect(permissions().map((c) => JSON.parse(c.body))).toEqual([
      { type: "anyone", role: "reader" },
      { type: "user", role: "writer", emailAddress: "meera@example.com" },
      { type: "user", role: "reader", emailAddress: "mum@example.com" },
    ]);
    expect(permissions()[1].url).toContain("sendNotificationEmail=true");

    const created = calls.filter((c) => c.url.endsWith("/contact-tags/create")).map((c) => JSON.parse(c.body).name);
    expect(created).not.toContain("ChaiChat");
    expect(created).toContain("City: Dallas");
    const imported = JSON.parse(calls.find((c) => c.url.endsWith("/contacts/import"))!.body);
    expect(imported.contacts).toEqual([{ email: "meera@example.com", name: "Meera Iyer" }]);
    expect(imported.tags).toContain("Woman");
  });

  it("deletes the document if it cannot be shared", async () => {
    failing = (c) => c.url.includes("/permissions") && c.body.includes("anyone");
    await expect(createBiodata(PROFILE, null, "live")).rejects.toThrow(/Google Drive/);
    expect(calls.some((c) => c.method === "DELETE" && c.url.endsWith("/files/doc-1"))).toBe(true);
    expect(calls.some((c) => c.url.includes("luma"))).toBe(false);
  });

  it("still returns the link when email or Luma fail, and says so", async () => {
    failing = (c) => c.body.includes("meera@example.com") && (c.url.includes("/permissions") || c.url.includes("/contacts/import"));
    const result = await createBiodata(PROFILE, null, "live");
    expect(result).toMatchObject({ emailed: ["mum@example.com"], onInviteList: false });
    expect(vi.mocked(console.error).mock.calls.flat().join(" ")).toContain("ACTION NEEDED");
  });

  it("creates nothing if the writing step fails", async () => {
    failing = (c) => c.url.includes("anthropic.com");
    await expect(createBiodata(PROFILE, null, "live")).rejects.toThrow();
    expect(calls.every((c) => c.url.includes("anthropic.com"))).toBe(true);
  });
});
