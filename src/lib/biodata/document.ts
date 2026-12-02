import "server-only";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type IRunOptions,
} from "docx";
import { factSections, type Row } from "@/lib/profile/format";
import type { Photo } from "@/lib/profile/photo";
import type { Profile } from "@/lib/profile/schema";
import type { Prose } from "./prose";

const PINK = "C80F5C";
const MUTED = "6B5560";
/** Page width inside the margins, in twentieths of a point (US Letter, 0.75" margins). */
const CONTENT_WIDTH = 12240 - 2 * 1080;
const LABEL_WIDTH = 2600;

/** The font is set on every run because some viewers ignore the document default. */
const run = (options: IRunOptions) => new TextRun({ font: "Arial", ...options });

export function documentTitle(p: Profile): string {
  return `${p.firstName} ${p.lastName} - Biodata`;
}

/** Control characters are invalid in the document's XML and would stop it opening. */
const clean = (value: string) => value.replace(/[\u0000-\u0008\u000b-\u001f￾￿]/g, "");

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_CELL_BORDERS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER };
const NO_TABLE_BORDERS = { ...NO_CELL_BORDERS, insideHorizontal: NO_BORDER, insideVertical: NO_BORDER };
const PHOTO_COLUMN = 2600;

type Align = (typeof AlignmentType)[keyof typeof AlignmentType];

function line(
  text: string,
  options: { size: number; color?: string; bold?: boolean; after?: number; align?: Align },
) {
  return new Paragraph({
    alignment: options.align ?? AlignmentType.CENTER,
    spacing: { after: options.after ?? 80 },
    children: [run({ text: clean(text), size: options.size, color: options.color, bold: options.bold })],
  });
}

function heading(text: string) {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 150, after: 70 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "F3B7CF", space: 2 } },
    children: [run({ text, bold: true, size: 25, color: PINK })],
  });
}

function body(text: string) {
  return clean(text)
    .split(/\n+/)
    .map((text) => new Paragraph({ spacing: { after: 60 }, children: [run({ text })] }));
}

function factTable(rows: Row[]) {
  const cell = (text: string, width: number, color?: string) =>
    new TableCell({
      width: { size: width, type: WidthType.DXA },
      margins: { top: 10, bottom: 10, left: 0, right: 100 },
      borders: NO_CELL_BORDERS,
      children: [new Paragraph({ children: [run({ text: clean(text).replace(/\n+/g, " "), color })] })],
    });
  return new Table({
    columnWidths: [LABEL_WIDTH, CONTENT_WIDTH - LABEL_WIDTH],
    // Fixed widths keep the value column aligned from one section to the next.
    layout: TableLayoutType.FIXED,
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    borders: NO_TABLE_BORDERS,
    rows: rows.map(
      ([label, value]) =>
        new TableRow({
          cantSplit: true,
          children: [cell(label, LABEL_WIDTH, MUTED), cell(value, CONTENT_WIDTH - LABEL_WIDTH)],
        }),
    ),
  });
}

function portrait(photo: Photo) {
  // Fit within 130 x 160 pixels without distorting.
  const scale = Math.min(130 / photo.width, 160 / photo.height);
  return new Paragraph({
    children: [
      new ImageRun({
        type: "jpg",
        data: photo.bytes,
        transformation: { width: Math.round(photo.width * scale), height: Math.round(photo.height * scale) },
        altText: { name: "Photo", title: "Photo", description: "Profile photo" },
      }),
    ],
  });
}

/** Name beside the photo, or centred when there is no photo. */
function masthead(profile: Profile, photo: Photo | null): (Paragraph | Table)[] {
  const align = photo ? AlignmentType.LEFT : AlignmentType.CENTER;
  const title = [
    line(`${profile.firstName} ${profile.lastName}`, { size: 48, bold: true, color: PINK, align }),
    line([profile.occupation, profile.city].filter(Boolean).join(" · "), { size: 22, color: MUTED, align }),
  ];
  if (!photo) return title;

  const cell = (width: number, children: Paragraph[], left = 0) =>
    new TableCell({
      width: { size: width, type: WidthType.DXA },
      verticalAlign: VerticalAlign.CENTER,
      margins: { left, right: 0 },
      borders: NO_CELL_BORDERS,
      children,
    });
  return [
    new Table({
      columnWidths: [PHOTO_COLUMN, CONTENT_WIDTH - PHOTO_COLUMN],
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      borders: NO_TABLE_BORDERS,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [cell(PHOTO_COLUMN, [portrait(photo)]), cell(CONTENT_WIDTH - PHOTO_COLUMN, title, 240)],
        }),
      ],
    }),
  ];
}

/** A Word file, which Google Drive converts into an editable Google Doc on upload. */
export async function buildDocument(profile: Profile, prose: Prose, photo: Photo | null): Promise<Buffer> {
  const own = profile.fillingAs === "Me";
  const blessing = profile.blessing && profile.blessing !== "None" ? profile.blessing : null;
  const children: (Paragraph | Table)[] = [
    ...(blessing ? [line(blessing, { size: 24, color: PINK, after: 100 })] : []),
    ...masthead(profile, photo),
    heading(own ? "About me" : `About ${profile.firstName}`),
    ...body(prose.about),
    heading("Looking for"),
    ...body(prose.lookingFor),
    ...factSections(profile).flatMap((section) => [heading(section.title), factTable(section.rows)]),
  ];

  const document = new Document({
    title: clean(documentTitle(profile)),
    creator: "ChaiChat",
    styles: { default: { document: { run: { font: "Arial", size: 20, color: "24111A" } } } },
    sections: [
      {
        properties: {
          page: { size: { width: 12240, height: 15840 }, margin: { top: 720, bottom: 720, left: 1080, right: 1080 } },
        },
        children,
      },
    ],
  });
  return Packer.toBuffer(document);
}
