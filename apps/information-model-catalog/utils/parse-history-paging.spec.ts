import { parseHistoryPaging } from "./parse-history-paging";

const parse = (query: string) =>
  parseHistoryPaging(new URLSearchParams(query), 10);

describe("parseHistoryPaging", () => {
  it("uses the defaults when nothing is given", () => {
    expect(parse("")).toEqual({ page: 0, size: 10 });
  });

  it("reads page and size", () => {
    expect(parse("page=3&size=25")).toEqual({ page: 3, size: 25 });
  });

  it.each(["page=-1", "page=1.5", "page=abc", "page=", "size=0", "size=101"])(
    "rejects %s",
    (query) => {
      expect(parse(query)).toBeNull();
    },
  );

  it("accepts the largest page size catalog-backend allows", () => {
    expect(parse("size=100")).toEqual({ page: 0, size: 100 });
  });
});
