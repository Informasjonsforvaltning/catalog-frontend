import { parseInformationModelRegistration } from "./parse-information-model-registration";

describe("parseInformationModelRegistration", () => {
  it("accepts a minimal registration with a content title", () => {
    expect(
      parseInformationModelRegistration({
        content: { title: { nb: "Tittel" } },
      }),
    ).toEqual({
      content: expect.objectContaining({ title: { nb: "Tittel" } }),
    });
  });

  it("keeps known fields and drops unknown ones", () => {
    const parsed = parseInformationModelRegistration({
      version: { number: "1.2.3" },
      content: {
        title: { nb: "Tittel" },
        description: { nb: "Beskrivelse" },
        contactPoints: [{ name: { nb: "Kontakt" }, email: "a@example.com" }],
        subjects: ["https://example.com/subject"],
        id: "should-be-dropped",
      },
      id: "should-be-dropped",
      published: true,
    });

    expect(parsed).toEqual({
      version: { number: "1.2.3" },
      content: expect.objectContaining({
        title: { nb: "Tittel" },
        description: { nb: "Beskrivelse" },
        contactPoints: [
          {
            name: { nb: "Kontakt" },
            email: "a@example.com",
            telephone: undefined,
            url: undefined,
          },
        ],
        subjects: ["https://example.com/subject"],
      }),
    });
    expect(parsed).not.toHaveProperty("id");
    expect(parsed).not.toHaveProperty("published");
    expect(parsed?.content).not.toHaveProperty("id");
  });

  it("accepts null for nullable fields", () => {
    expect(
      parseInformationModelRegistration({
        version: null,
        content: {
          title: { en: "Title" },
          description: null,
          contactPoints: null,
        },
      }),
    ).not.toBeNull();
  });

  it.each([
    ["a non-object body", "title"],
    ["an array body", [{ content: { title: { nb: "Tittel" } } }]],
    ["a missing content", {}],
    ["a flat model without content", { title: { nb: "Tittel" } }],
    ["a missing title", { content: {} }],
    ["a title that is not an object", { content: { title: "Tittel" } }],
    ["a title without text", { content: { title: { nb: "", en: "" } } }],
    ["a title with a non-string value", { content: { title: { nb: 42 } } }],
    [
      "a non-array contactPoints",
      { content: { title: { nb: "T" }, contactPoints: {} } },
    ],
    [
      "a contact point with a non-string email",
      { content: { title: { nb: "T" }, contactPoints: [{ email: 1 }] } },
    ],
    [
      "a version that is not major.minor.patch",
      { version: { number: "1.0" }, content: { title: { nb: "T" } } },
    ],
    [
      "a version given as an object",
      {
        version: { number: { major: 1, minor: 0, patch: 0 } },
        content: { title: { nb: "T" } },
      },
    ],
    ["a non-string status", { content: { title: { nb: "T" }, status: 1 } }],
    ["non-string subjects", { content: { title: { nb: "T" }, subjects: [1] } }],
  ])("rejects %s", (_description, body) => {
    expect(parseInformationModelRegistration(body)).toBeNull();
  });
});
