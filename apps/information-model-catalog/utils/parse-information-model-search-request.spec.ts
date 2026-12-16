import { parseInformationModelSearchRequest } from "./parse-information-model-search-request";

describe("parseInformationModelSearchRequest", () => {
  it("accepts an empty body", () => {
    expect(parseInformationModelSearchRequest({})).toEqual({});
  });

  it("keeps every known field", () => {
    expect(
      parseInformationModelSearchRequest({
        query: "modell",
        filters: {
          published: true,
          status: ["http://example.com/status/DEVELOP"],
        },
        sort: { field: "TITLE", direction: "DESC" },
        page: 2,
        size: 5,
      }),
    ).toEqual({
      query: "modell",
      filters: {
        published: true,
        status: ["http://example.com/status/DEVELOP"],
      },
      sort: { field: "TITLE", direction: "DESC" },
      page: 2,
      size: 5,
    });
  });

  it("drops unknown fields and unknown filters", () => {
    expect(
      parseInformationModelSearchRequest({
        query: "modell",
        catalogId: "123456789",
        filters: { published: false, subject: ["x"] },
      }),
    ).toEqual({ query: "modell", filters: { published: false } });
  });

  it("trims the query and leaves out an empty one", () => {
    expect(parseInformationModelSearchRequest({ query: "  modell " })).toEqual({
      query: "modell",
    });
    expect(parseInformationModelSearchRequest({ query: "   " })).toEqual({});
  });

  it("leaves out empty filters", () => {
    expect(
      parseInformationModelSearchRequest({ filters: { status: [] } }),
    ).toEqual({});
  });

  it("keeps a sort without a direction", () => {
    expect(
      parseInformationModelSearchRequest({ sort: { field: "RELEVANCE" } }),
    ).toEqual({ sort: { field: "RELEVANCE" } });
  });

  it("clamps size to 1..100 and page to at least 0", () => {
    expect(parseInformationModelSearchRequest({ size: 500 })).toEqual({
      size: 100,
    });
    expect(parseInformationModelSearchRequest({ size: 0 })).toEqual({
      size: 1,
    });
    expect(parseInformationModelSearchRequest({ page: -3 })).toEqual({
      page: 0,
    });
    expect(parseInformationModelSearchRequest({ page: 1.7 })).toEqual({
      page: 1,
    });
  });

  it.each([
    ["a non-object body", "query"],
    ["an array body", []],
    ["null", null],
    ["a non-string query", { query: 42 }],
    ["a query over 1000 characters", { query: "a".repeat(1001) }],
    ["non-object filters", { filters: "published" }],
    ["a non-boolean published filter", { filters: { published: "true" } }],
    ["a string status filter", { filters: { status: "uri" } }],
    ["a status filter with non-strings", { filters: { status: [1] } }],
    ["an unknown sort field", { sort: { field: "SCORE" } }],
    [
      "an unknown sort direction",
      { sort: { field: "TITLE", direction: "UP" } },
    ],
    ["a non-number page", { page: "1" }],
    ["a non-finite size", { size: Number.POSITIVE_INFINITY }],
  ])("rejects %s", (_, body) => {
    expect(parseInformationModelSearchRequest(body)).toBeNull();
  });
});
