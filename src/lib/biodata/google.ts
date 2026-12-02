import "server-only";
import { randomBytes } from "node:crypto";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const DRIVE = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const GOOGLE_DOC = "application/vnd.google-apps.document";

let cached: { token: string; expiresAt: number; refreshToken: string } | undefined;

async function accessToken(): Promise<string> {
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN!;
  if (cached && cached.refreshToken === refreshToken && cached.expiresAt > Date.now()) return cached.token;

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`Google sign-in failed (${response.status}). Run "pnpm google:connect" again.`);
  }
  const body = (await response.json()) as { access_token: string; expires_in: number };
  cached = {
    token: body.access_token,
    refreshToken,
    // Renew a minute early so a token never expires mid-request.
    expiresAt: Date.now() + (body.expires_in - 60) * 1000,
  };
  return cached.token;
}

async function driveFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${await accessToken()}` },
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    // Google's reason is needed to diagnose failures; it can mention a recipient's address.
    throw new Error(`Google Drive ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return response;
}

export async function createGoogleDoc(name: string, docx: Buffer): Promise<{ id: string; url: string }> {
  const folder = process.env.GOOGLE_DRIVE_FOLDER_ID;
  const metadata = { name, mimeType: GOOGLE_DOC, ...(folder ? { parents: [folder] } : {}) };
  const boundary = `chaichat-${randomBytes(16).toString("hex")}`;
  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
        `--${boundary}\r\nContent-Type: ${DOCX}\r\n\r\n`,
    ),
    docx,
    Buffer.from(`\r\n--${boundary}--`),
  ]);
  const response = await driveFetch(`${UPLOAD}?uploadType=multipart&fields=id,webViewLink`, {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body: new Uint8Array(body),
  });
  const file = (await response.json()) as { id: string; webViewLink?: string };
  return { id: file.id, url: file.webViewLink ?? `https://docs.google.com/document/d/${file.id}/edit` };
}

async function addPermission(fileId: string, permission: object, query = ""): Promise<void> {
  await driveFetch(`${DRIVE}/${encodeURIComponent(fileId)}/permissions${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(permission),
  });
}

/** Lets family open the link without signing in. */
export function shareWithAnyone(fileId: string): Promise<void> {
  return addPermission(fileId, { type: "anyone", role: "reader" });
}

/** Google emails the person the link. */
export function shareWithPerson(fileId: string, email: string, role: "writer" | "reader"): Promise<void> {
  const query = new URLSearchParams({
    sendNotificationEmail: "true",
    emailMessage: "Here is the biodata created with ChaiChat. You can forward this link to family.",
  });
  return addPermission(fileId, { type: "user", role, emailAddress: email }, `?${query}`);
}

export async function deleteFile(fileId: string): Promise<void> {
  await driveFetch(`${DRIVE}/${encodeURIComponent(fileId)}`, { method: "DELETE" });
}
