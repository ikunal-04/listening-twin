import { describe, expect, it } from "vitest";
import { songKey } from "./normalize";

describe("songKey", () => {
  it("ignores feat, brackets, case, extra artists", () => {
    expect(songKey("Khat (feat. Someone)", "Navjot Ahuja, Other")).toBe(songKey("khat", "navjot ahuja"));
  });
  it("strips accents and punctuation", () => {
    expect(songKey("Café del Mar!", "Énergie & Co")).toBe("cafe del mar|energie");
  });
  it("handles 'ft.' in title and 'x' collabs", () => {
    expect(songKey("Satellite Station ft. A", "B x C")).toBe(songKey("Satellite Station", "B"));
  });
  it("keeps different songs different", () => {
    expect(songKey("Khat", "Navjot Ahuja")).not.toBe(songKey("Khat", "Someone Else"));
  });
});
