import { toSearchRequest } from "./information-model-search";

describe("toSearchRequest", () => {
  it("asks for the first page with backend defaults when nothing is set", () => {
    expect(toSearchRequest({}, 5)).toEqual({ page: 0, size: 5 });
    expect(
      toSearchRequest(
        {
          searchTerm: null,
          filterStatus: null,
          filterPublicationState: null,
          sortValue: null,
          page: null,
        },
        5,
      ),
    ).toEqual({ page: 0, size: 5 });
  });

  it("trims the search term and leaves out an empty one", () => {
    expect(toSearchRequest({ searchTerm: "  modell " }, 5)).toMatchObject({
      query: "modell",
    });
    expect(toSearchRequest({ searchTerm: "   " }, 5)).not.toHaveProperty(
      "query",
    );
  });

  it("filters on the selected statuses", () => {
    expect(
      toSearchRequest({ filterStatus: ["uri-a", "uri-b"] }, 5),
    ).toMatchObject({ filters: { status: ["uri-a", "uri-b"] } });
    expect(toSearchRequest({ filterStatus: [] }, 5)).not.toHaveProperty(
      "filters",
    );
  });

  it.each([
    [["published"], true],
    [["unpublished"], false],
  ])("filters published for %p", (filterPublicationState, published) => {
    expect(toSearchRequest({ filterPublicationState }, 5)).toMatchObject({
      filters: { published },
    });
  });

  it.each([[[]], [["published", "unpublished"]], [["other"]]])(
    "leaves out the published filter for %p",
    (filterPublicationState) => {
      expect(toSearchRequest({ filterPublicationState }, 5)).not.toHaveProperty(
        "filters",
      );
    },
  );

  it("combines filters", () => {
    expect(
      toSearchRequest(
        { filterStatus: ["uri-a"], filterPublicationState: ["unpublished"] },
        5,
      ),
    ).toMatchObject({ filters: { published: false, status: ["uri-a"] } });
  });

  it.each([
    ["relevance", { field: "RELEVANCE" }],
    ["titleAsc", { field: "TITLE", direction: "ASC" }],
    ["titleDesc", { field: "TITLE", direction: "DESC" }],
    ["lastChanged", { field: "LAST_MODIFIED", direction: "DESC" }],
  ])("sorts %s", (sortValue, sort) => {
    expect(toSearchRequest({ sortValue }, 5)).toMatchObject({ sort });
  });

  it.each([[""], ["unknown"]])("leaves out the sort for %p", (sortValue) => {
    expect(toSearchRequest({ sortValue }, 5)).not.toHaveProperty("sort");
  });

  it("passes page and size, never a negative page", () => {
    expect(toSearchRequest({ page: 3 }, 10)).toEqual({ page: 3, size: 10 });
    expect(toSearchRequest({ page: -1 }, 5)).toEqual({ page: 0, size: 5 });
  });
});
