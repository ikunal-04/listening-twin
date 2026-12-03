import { describe, expect, it } from "vitest";
import { countryCode, describeTwin, parseCard } from "./card";
import { countryName } from "./countries";

// Tesseract's output for a real Wrapped 2026 Audio Twin screenshot.
const REAL = `20:17 ® © 1 - i0r @ EB 56+ wl EB
< S Db
Your audio twin is close to
New Braunfels, USA
Age Star sign
20 Libra
Usually listens Joined Spotify
Early evening August 2025
’ eH
Next Wa
:`;

describe("parseCard", () => {
  it("reads a real card", () => {
    expect(parseCard(REAL)).toEqual({ city: "New Braunfels", country: "US", age: 20, sign: "Libra", listens: "Early evening", joined: "August 2025" });
  });

  it("copes with a place on two lines, misread letters and other countries", () => {
    const c = parseCard(`Your audio twin is close to\nSão Paulo,\nBrazil\nAge   Star sign\n27    Sagitarius\nUsually listens Joined Spotify\nLate night March 2016`);
    expect(c).toEqual({ city: "São Paulo", country: "BR", age: 27, sign: "Sagittarius", listens: "Late night", joined: "March 2016" });
  });

  it("leaves out what it cannot read", () => {
    expect(parseCard("nothing useful here")).toEqual({ city: null, country: null, age: null, sign: null, listens: null, joined: null });
  });
});

describe("countryCode", () => {
  it("knows Spotify's short names", () => {
    expect(["USA", "UK", "UAE", "India", "the Netherlands", "Türkiye", "South Korea"].map(countryCode)).toEqual(["US", "GB", "AE", "IN", "NL", "TR", "KR"]);
  });
});

it("describes a twin", () => {
  expect(describeTwin({ sign: "Libra", age: 20, city: "New Braunfels", country: "US" }, countryName)).toBe("a 20-year-old Libra close to New Braunfels, United States");
  expect(describeTwin({ sign: "Aries", age: 18, city: null, country: "IN" }, countryName)).toBe("an 18-year-old Aries in India");
});
