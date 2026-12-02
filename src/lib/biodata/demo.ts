import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DIRECTORY = ".demo-output";
const ID = /^[0-9a-f-]{36}$/;

export async function saveDemoDocument(docx: Buffer): Promise<string> {
  const id = randomUUID();
  await mkdir(DIRECTORY, { recursive: true });
  await writeFile(path.join(DIRECTORY, `${id}.docx`), docx);
  return id;
}

export async function readDemoDocument(id: string): Promise<Buffer | null> {
  if (!ID.test(id)) return null;
  return readFile(path.join(DIRECTORY, `${id}.docx`)).catch(() => null);
}
