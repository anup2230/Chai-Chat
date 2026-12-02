// One-time setup: lets ChaiChat create Google Docs in your Drive.
// Uses the narrow "drive.file" permission, which covers only files this app creates.
import { createHash, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), true);
const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
if (!clientId || !clientSecret) {
  console.error("Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local first (see README).");
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const verifier = randomBytes(48).toString("base64url");
let redirectUri;

function saveSetting(text, name, value) {
  const line = `${name}=${value}`;
  const pattern = new RegExp(`^${name}=.*$`, "m");
  return pattern.test(text) ? text.replace(pattern, () => line) : `${text.replace(/\n?$/, "\n")}${line}\n`;
}

async function json(response, step) {
  if (!response.ok) throw new Error(`${step} failed (${response.status}): ${await response.text()}`);
  return response.json();
}

async function finish(code) {
  const tokens = await json(
    await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri,
        grant_type: "authorization_code", code_verifier: verifier,
      }),
    }),
    "Token exchange",
  );
  if (!tokens.refresh_token) throw new Error("Google did not return a refresh token. Run this again.");

  let env = "";
  try {
    env = readFileSync(".env.local", "utf8");
  } catch {
    // The file is created below.
  }
  env = saveSetting(env, "GOOGLE_REFRESH_TOKEN", tokens.refresh_token);

  if (!process.env.GOOGLE_DRIVE_FOLDER_ID) {
    const folder = await json(
      await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
        method: "POST",
        headers: { Authorization: `Bearer ${tokens.access_token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: "ChaiChat biodatas", mimeType: "application/vnd.google-apps.folder" }),
      }),
      "Creating the Drive folder",
    );
    env = saveSetting(env, "GOOGLE_DRIVE_FOLDER_ID", folder.id);
  }
  writeFileSync(".env.local", env, { mode: 0o600 });
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, redirectUri);
  if (url.pathname !== "/" || url.searchParams.get("state") !== state) {
    response.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get("code");
  try {
    if (!code) throw new Error(`Google returned: ${url.searchParams.get("error") ?? "no code"}`);
    await finish(code);
    response.end("Connected. You can close this tab.");
    console.log("Connected. GOOGLE_REFRESH_TOKEN and the folder ID were saved to .env.local.");
  } catch (error) {
    response.writeHead(500).end("Connection failed. See the terminal.");
    console.error(error.message);
    process.exitCode = 1;
  }
  server.close();
  server.closeAllConnections();
});

server.listen(0, "127.0.0.1", () => {
  redirectUri = `http://127.0.0.1:${server.address().port}`;
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/drive.file",
    access_type: "offline",
    prompt: "consent",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  console.log(`\nOpen this link, sign in with the Google account that should own the biodatas:\n\nhttps://accounts.google.com/o/oauth2/v2/auth?${query}\n`);
});
