const CODES =
  "AE AR AT AU BD BE BR CA CH CL CN CO CZ DE DK EG ES FI FR GB GH GR HK HU ID IE IL IN IT JP KE KR LK MA MX MY NG NL NO NP NZ PE PH PK PL PT QA RO RU SA SE SG TH TR TW UA US VN ZA"
    .split(" ");
const names = new Intl.DisplayNames(["en"], { type: "region" });

export const COUNTRIES = CODES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
  a.name.localeCompare(b.name),
);
export const COUNTRY_CODES = new Set(CODES);
export const countryName = (code: string) => names.of(code) ?? code;
