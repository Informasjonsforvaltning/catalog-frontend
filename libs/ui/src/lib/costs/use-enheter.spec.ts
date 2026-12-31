import { enhetName, enhetUri, orgNmbFromEnhetUri } from "./use-enheter";

describe("enhet uri helpers", () => {
  it("round-trips an organization number", () => {
    expect(orgNmbFromEnhetUri(enhetUri("991825827"))).toBe("991825827");
  });

  it("ignores uris outside Enhetsregisteret", () => {
    expect(
      orgNmbFromEnhetUri("https://example.com/enheter/991825827"),
    ).toBeUndefined();
  });

  it("uses the name when found, otherwise the organization number or uri", () => {
    const enheter = [{ organisasjonsnummer: "991825827", navn: "DIGDIR" }];
    expect(enhetName(enhetUri("991825827"), enheter)).toBe("DIGDIR");
    expect(enhetName(enhetUri("123456789"), enheter)).toBe("123456789");
    expect(enhetName("https://example.com/org", enheter)).toBe(
      "https://example.com/org",
    );
  });
});
