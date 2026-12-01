import { describe, expect, it } from "vitest";
import { ALL_FIELDS } from "@/lib/biodata/fields";
import { buildSections, formatHeight, formatTime } from "@/lib/biodata/format";
import { sniffImageType } from "@/lib/biodata/photo";
import { SAMPLE_BIODATA } from "@/lib/biodata/sample";
import { ageOn, completeness, parseBiodata, withoutContact } from "@/lib/biodata/schema";
import { safeNextPath } from "@/lib/safe-path";

describe("ageOn", () => {
  const today = new Date("2026-11-30T12:00:00Z");
  it("counts the birthday itself", () => expect(ageOn("2008-11-30", today)).toBe(18));
  it("is one less the day before", () => expect(ageOn("2008-12-01", today)).toBe(17));
  it("rejects impossible dates", () => expect(ageOn("1999-02-30", today)).toBeNull());
});

describe("parseBiodata", () => {
  it("accepts the sample", () => expect(parseBiodata(SAMPLE_BIODATA).errors).toEqual({}));

  it("keeps valid answers when another is invalid", () => {
    const { data, errors } = parseBiodata({ fullName: "  Ravi  ", contactEmail: "nope", city: "" });
    expect(data).toEqual({ fullName: "Ravi" });
    expect(errors.contactEmail).toBeTruthy();
  });

  it("refuses minors", () => {
    const year = new Date().getUTCFullYear() - 17;
    expect(parseBiodata({ dateOfBirth: `${year}-01-01` }).errors.dateOfBirth).toMatch(/18/);
  });

  it("rejects values outside the option lists and drops unknown keys", () => {
    const { data, errors } = parseBiodata({ religion: "<script>", invocation: "toString", admin: "yes" });
    expect(data).toEqual({});
    expect(Object.keys(errors).sort()).toEqual(["invocation", "religion"]);
  });

  it("survives junk input", () => {
    for (const input of [null, 3, "x", []]) expect(parseBiodata(input).data).toEqual({});
  });

  it("limits long text", () => {
    expect(parseBiodata({ about: "a".repeat(701) }).errors.about).toBeTruthy();
  });
});

describe("completeness", () => {
  it("is 0% when empty and 100% when required answers are present", () => {
    expect(completeness({}).percent).toBe(0);
    const filled = Object.fromEntries(ALL_FIELDS.filter((f) => f.required).map((f) => [f.name, "x"]));
    expect(completeness(filled)).toMatchObject({ percent: 100, isComplete: true });
  });
});

describe("sheet formatting", () => {
  it("formats height and time", () => {
    expect(formatHeight("65")).toBe("5′ 5″ (165 cm)");
    expect(formatTime("00:05")).toBe("12:05 AM");
    expect(formatTime("13:30")).toBe("1:30 PM");
  });

  it("omits empty sections", () => {
    expect(buildSections({})).toEqual([]);
    expect(buildSections({ gotra: "Kashyap" }).map((s) => s.title)).toEqual(["Faith and horoscope"]);
  });

  it("strips every contact field for shared links", () => {
    const stripped = withoutContact({
      fullName: "A", contactName: "B", contactRelation: "C", contactPhone: "D", contactEmail: "E",
    });
    expect(stripped).toEqual({ fullName: "A" });
  });
});

describe("sniffImageType", () => {
  it("detects real images", () => {
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(new TextEncoder().encode("RIFF0000WEBPxxxx"))).toBe("image/webp");
  });
  it("rejects markup posing as an image", () => {
    expect(sniffImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });
});

describe("safeNextPath", () => {
  it("keeps local paths", () => expect(safeNextPath("/biodata/edit?step=you")).toBe("/biodata/edit?step=you"));
  it.each(["https://evil.test", "//evil.test", "/\\evil.test", "/\tevil", undefined, ["/a"]])(
    "rejects %s",
    (value) => expect(safeNextPath(value)).toBe("/dashboard"),
  );
});
