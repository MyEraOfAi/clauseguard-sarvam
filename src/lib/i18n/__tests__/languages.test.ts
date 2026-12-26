import { describe, expect, it } from "vitest";
import { getLanguageConfig, SUPPORTED_LANGUAGES } from "@/lib/i18n/languages";

describe("Indian Languages & RTL Configuration", () => {
  it("supports all 12 configured languages", () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(12);
    const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
    expect(codes).toEqual(
      expect.arrayContaining([
        "en",
        "te",
        "hi",
        "mr",
        "ta",
        "kn",
        "ml",
        "bn",
        "gu",
        "pa",
        "or",
        "ur",
      ])
    );
  });

  it("sets RTL direction and Urdu font class for Urdu", () => {
    const ur = getLanguageConfig("ur");
    expect(ur.dir).toBe("rtl");
    expect(ur.fontClass).toBe("font-urdu");
    expect(ur.isIndic).toBe(true);
  });

  it("sets LTR and Telugu font class for Telugu, falling back to English on unknown", () => {
    const te = getLanguageConfig("te");
    expect(te.dir).toBe("ltr");
    expect(te.fontClass).toBe("font-telugu");
    expect(getLanguageConfig("unknown").code).toBe("en");
  });
});
