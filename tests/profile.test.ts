import { describe, expect, it } from "vitest";
import { getMode, turnstileSiteKey } from "@/lib/biodata/config";
import { createLimiter } from "@/lib/biodata/guard";
import { ageBand, inviteTags } from "@/lib/biodata/luma-contacts";
import { proseInput } from "@/lib/biodata/prose";
import { factSections } from "@/lib/profile/format";
import { readJpeg } from "@/lib/profile/photo";
import { ageOn, validateProfile } from "@/lib/profile/schema";
import { PROFILE } from "./fixtures";

describe("validateProfile", () => {
  it("accepts a complete submission", () => expect(validateProfile(PROFILE).errors).toEqual({}));

  it("requires the essentials and both consents", () => {
    const { errors } = validateProfile({});
    expect(Object.keys(errors)).toEqual(expect.arrayContaining(["firstName", "email", "consentAge", "consentData", "sunday"]));
    expect(errors.gotra).toBeUndefined();
    expect(errors.parentEmail).toBeUndefined();
  });

  it("refuses minors and impossible dates", () => {
    const young = `${new Date().getUTCFullYear() - 17}-01-01`;
    expect(validateProfile({ ...PROFILE, dateOfBirth: young }).errors.dateOfBirth).toBeTruthy();
    expect(ageOn("1999-02-30")).toBeNull();
  });

  it("rejects values outside the options and drops unknown keys", () => {
    const { data, errors } = validateProfile({ ...PROFILE, religion: "x", consentData: "no", admin: "1" });
    expect(Object.keys(errors).sort()).toEqual(["consentData", "religion"]);
    expect(data).not.toHaveProperty("admin");
  });
});

describe("privacy", () => {
  it("sends the writer no surname, contacts, birth date or faith", () => {
    const sent = JSON.stringify(proseInput(PROFILE));
    for (const secret of ["Iyer", "meera@", "mum@", "555-0142", "1995-07-21", "Hindu", "Bharadwaja"]) {
      expect(sent).not.toContain(secret);
    }
    expect(sent).toContain("Meera");
  });

  it("prints contact details only when asked", () => {
    expect(JSON.stringify(factSections({ ...PROFILE, showContact: undefined }))).not.toMatch(/meera@|555-0142/);
    expect(JSON.stringify(factSections(PROFILE))).toMatch(/meera@example\.com/);
    // A parent's address is only for delivery.
    expect(JSON.stringify(factSections(PROFILE))).not.toContain("mum@");
  });
});

describe("invite tags", () => {
  it("tags city, age band and gender", () => {
    expect(inviteTags(PROFILE)).toEqual(["ChaiChat", "Woman", expect.stringMatching(/^Age /), "City: Dallas"]);
    expect(inviteTags({ ...PROFILE, city: "  new   york, NY" })).toContain("City: New York");
  });
  it("bands ages", () => expect([18, 25, 34, 39, 40, 50].map(ageBand)).toEqual(["18-24", "25-29", "30-34", "35-39", "40-49", "50+"]));
});

describe("setup modes", () => {
  const all = { ANTHROPIC_API_KEY: "a", GOOGLE_CLIENT_ID: "b", GOOGLE_CLIENT_SECRET: "c", GOOGLE_REFRESH_TOKEN: "d", LUMA_API_KEY: "e" };
  it("is live only with every credential", () => {
    expect(getMode({ ...all, NODE_ENV: "production" })).toBe("live");
    expect(getMode({ ...all, LUMA_API_KEY: "", NODE_ENV: "production" })).toBe("closed");
    expect(getMode({ NODE_ENV: "development" })).toBe("demo");
  });
  it("needs both bot-check keys", () => {
    expect(turnstileSiteKey({ TURNSTILE_SITE_KEY: "a" })).toBeNull();
    expect(turnstileSiteKey({ TURNSTILE_SITE_KEY: "a", TURNSTILE_SECRET_KEY: "b" })).toBe("a");
  });
});

describe("createLimiter", () => {
  it("blocks after the limit and recovers after the window", () => {
    let time = 0;
    const limiter = createLimiter(2, 100, () => time);
    expect([limiter.take("a"), limiter.take("a"), limiter.take("a"), limiter.take("b")]).toEqual([true, true, false, true]);
    time = 101;
    expect(limiter.take("a")).toBe(true);
  });
});

describe("readJpeg", () => {
  const frame = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x20, 0x00, 0x10, 0x01, 0x01, 0x11, 0x00, 0xff, 0xd9]);
  it("reads the size", () => expect(readJpeg(frame)).toMatchObject({ height: 32, width: 16 }));
  it("rejects anything else", () => {
    expect(readJpeg(Buffer.from("<svg onload=alert(1)>"))).toBeNull();
    expect(readJpeg(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x00, 0, 0, 0, 0, 0, 0]))).toBeNull();
  });
});
