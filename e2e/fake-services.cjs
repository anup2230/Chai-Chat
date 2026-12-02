/* eslint-disable @typescript-eslint/no-require-imports -- Node loads this with --require */
// Test-only preload for a production server: stands in for Anthropic, Google, Luma and
// Turnstile, records what was sent, and refuses every other outbound request.
const { appendFileSync, writeFileSync } = require("node:fs");
let uploads = 0;
const path = require("node:path");

const real = globalThis.fetch;
const out = process.env.FAKE_LOG_DIR;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(String(input?.url ?? input));
  if (["localhost", "127.0.0.1"].includes(url.hostname)) return real(input, init);

  const raw = init.body;
  const body = raw instanceof Uint8Array ? Buffer.from(raw) : Buffer.from(String(raw ?? ""));
  const record = { method: init.method ?? "GET", url: url.toString() };
  if (!url.pathname.startsWith("/upload/")) record.body = body.toString();
  appendFileSync(path.join(out, "calls.jsonl"), `${JSON.stringify(record)}\n`);

  if (url.hostname === "api.anthropic.com") {
    const prose = {
      about: "I write software for a living and sing on weekends. I'm happiest with filter coffee, a long hike and a card game I fully intend to win.",
      lookingFor: "Someone warm and grounded, close to family, with a life they enjoy.",
    };
    return json({
      id: "msg_fake", type: "message", role: "assistant", model: "claude-opus-5-5",
      content: [{ type: "text", text: JSON.stringify(prose) }], stop_reason: "end_turn",
      usage: { input_tokens: 1, output_tokens: 1 },
    });
  }
  if (url.hostname === "oauth2.googleapis.com") return json({ access_token: "fake", expires_in: 3600 });
  if (url.hostname === "www.googleapis.com") {
    if (url.pathname.startsWith("/upload/")) {
      const start = body.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
      writeFileSync(path.join(out, `uploaded-${++uploads}.docx`), body.subarray(start, body.lastIndexOf("\r\n--")));
      return json({ id: "fake-doc", webViewLink: "https://docs.google.com/document/d/fake-doc/edit" });
    }
    return json({ id: "permission" });
  }
  if (url.hostname === "challenges.cloudflare.com") return json({ success: true });
  if (url.hostname === "public-api.luma.com") {
    if (url.pathname.endsWith("/events/list")) {
      const past = url.searchParams.has("before");
      const at = (days, hours) => new Date(Date.now() + days * 864e5 + hours * 36e5).toISOString();
      const event = (id, name, days, extra) => ({
        id, name, start_at: at(days, 0), end_at: at(days, 2), timezone: "America/Chicago",
        url: `https://luma.com/${id}`, visibility: "public", registration_open: true,
        location_visibility: "guests-only", meeting_url: "https://zoom.us/j/SECRET-JOIN", tags: [], ...extra,
      });
      const entries = past
        ? [event("evt-past", "Past mixer", -20, { location_type: "zoom" })]
        : [
            event("evt-live1", "Chai night", 5, { location_type: "offline", geo_address_json: { city: "Plano", city_state: "Plano, TX", address: "SECRET-STREET" }, tags: [{ name: "Ages 26-34" }] }),
            event("evt-live2", "Virtual mixer", 9, { location_type: "zoom", spots_remaining: 0, tags: [{ name: "Members" }] }),
          ];
      return json({ entries, has_more: false });
    }
    if (url.pathname.endsWith("/contact-tags/list")) return json({ entries: [], has_more: false });
    return json({});
  }
  throw new Error(`Blocked outbound request in tests: ${url.hostname}`);
};
