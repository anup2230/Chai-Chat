export const MAX_PHOTO_BYTES = 1_500_000;

export type Photo = { bytes: Buffer; width: number; height: number };

/**
 * Reads a JPEG's size from its frame header. Returns null for anything that is not a
 * well-formed JPEG, so the browser-supplied file type is never trusted.
 */
export function readJpeg(bytes: Buffer): Photo | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    const length = bytes.readUInt16BE(offset + 2);
    // Start-of-frame markers carry the dimensions; C4, C8 and CC are other segment types.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const height = bytes.readUInt16BE(offset + 5);
      const width = bytes.readUInt16BE(offset + 7);
      return width > 0 && height > 0 ? { bytes, width, height } : null;
    }
    if (length < 2) return null;
    offset += 2 + length;
  }
  return null;
}
