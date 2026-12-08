import { describe, expect, it } from "vitest";
import { listingFor, nextMixAndMingle, priceList } from "@/lib/events/series";

const next = (now: string) => nextMixAndMingle(new Date(now)).toISOString().slice(0, 10);

describe("nextMixAndMingle", () => {
  it("starts on January 8, 2027, even when asked earlier", () => {
    expect(next("2026-12-01T17:00:00Z")).toBe("2027-01-08");
    expect(next("2027-01-02T17:00:00Z")).toBe("2027-01-08");
  });
  it("is the first Friday afterwards", () => {
    expect(next("2027-01-10T17:00:00Z")).toBe("2027-02-05");
    expect(next("2027-02-06T17:00:00Z")).toBe("2027-03-05");
    expect(next("2027-12-04T17:00:00Z")).toBe("2028-01-07");
  });
  it("still shows tonight's event during a US evening", () => {
    expect(next("2027-02-06T04:00:00Z")).toBe("2027-02-05");
  });
});

describe("listingFor", () => {
  it("offers registration for January 8 only until it has passed", () => {
    expect(listingFor(nextMixAndMingle(new Date("2027-01-09T04:00:00Z")))?.url).toBe("https://luma.com/lvhv7ag7");
    expect(listingFor(nextMixAndMingle(new Date("2027-01-10T17:00:00Z")))).toBeNull();
  });
});

describe("priceList", () => {
  it("lists every series", () => {
    expect(priceList()).toBe("Mix & Mingle $10, Soul Sangam $25 and Garland Gala $100");
  });
});
