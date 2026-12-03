import { Operation } from "fast-json-patch";
import { JsonPatchOperation } from "@catalog-frontend/types";
import { applyPatchSafely } from ".";

type Doc = {
  definisjonForSpesialister?: {
    tekst?: Record<string, string>;
    kildebeskrivelse?: {
      forholdTilKilde?: string;
      kilde?: { tekst: string; uri: string }[];
    };
  } | null;
  merknad?: Record<string, string>;
};

describe("applyPatchSafely", () => {
  beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("applies operations when the document matches", () => {
    const doc: Doc = { merknad: { nb: "gammel" } };
    const ops: Operation[] = [
      { op: "replace", path: "/merknad/nb", value: "ny" },
      { op: "add", path: "/merknad/en", value: "new" },
    ];

    expect(applyPatchSafely(doc, ops)).toEqual({
      newDocument: { merknad: { nb: "ny", en: "new" } },
      appliedOperations: ops,
      skippedOperations: [],
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  test("does not mutate the input document or operations", () => {
    const doc: Doc = { merknad: { nb: "gammel" } };
    const ops: Operation[] = [
      { op: "replace", path: "/merknad/nb", value: "ny" },
    ];

    applyPatchSafely(doc, ops);

    expect(doc).toEqual({ merknad: { nb: "gammel" } });
    expect(ops).toEqual([{ op: "replace", path: "/merknad/nb", value: "ny" }]);
  });

  test("drops operations on a definition that was removed (null) and keeps the rest", () => {
    const doc: Doc = { definisjonForSpesialister: null, merknad: { nb: "a" } };
    const sourceRelation: Operation = {
      op: "replace",
      path: "/definisjonForSpesialister/kildebeskrivelse/forholdTilKilde",
      value: "sitatFraKilde",
    };
    const source: Operation = {
      op: "add",
      path: "/definisjonForSpesialister/kildebeskrivelse/kilde/0",
      value: { tekst: "kilde", uri: "https://example.com" },
    };
    const comment: Operation = {
      op: "replace",
      path: "/merknad/nb",
      value: "b",
    };
    const ops: Operation[] = [sourceRelation, source, comment];

    expect(applyPatchSafely(doc, ops)).toEqual({
      newDocument: { definisjonForSpesialister: null, merknad: { nb: "b" } },
      appliedOperations: [comment],
      skippedOperations: [sourceRelation, source],
    });
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  test("drops operations on a definition that is absent", () => {
    const doc: Doc = {};
    const op: Operation = {
      op: "replace",
      path: "/definisjonForSpesialister/kildebeskrivelse/forholdTilKilde",
      value: "sitatFraKilde",
    };

    expect(applyPatchSafely(doc, [op])).toEqual({
      newDocument: {},
      appliedOperations: [],
      skippedOperations: [op],
    });
  });

  test("drops replace and remove operations on fields that no longer exist", () => {
    const doc: Doc = { merknad: { nb: "a" } };
    const ops: Operation[] = [
      { op: "replace", path: "/merknad/en", value: "b" },
      { op: "remove", path: "/merknad/nn" },
    ];

    expect(applyPatchSafely(doc, ops)).toEqual({
      newDocument: { merknad: { nb: "a" } },
      appliedOperations: [],
      skippedOperations: ops,
    });
  });

  test("adds a whole definition when only the definition itself is missing", () => {
    const doc: Doc = {};
    const definition = {
      tekst: { nb: "tekst" },
      kildebeskrivelse: { forholdTilKilde: "egendefinert", kilde: [] },
    };
    const ops: Operation[] = [
      { op: "add", path: "/definisjonForSpesialister", value: definition },
    ];

    expect(applyPatchSafely(doc, ops)).toEqual({
      newDocument: { definisjonForSpesialister: definition },
      appliedOperations: ops,
      skippedOperations: [],
    });
  });

  test("drops unknown and malformed operations", () => {
    const doc: Doc = { merknad: { nb: "a" } };
    const unknown: JsonPatchOperation = {
      op: "unknown",
      path: "/merknad/nb",
      value: "b",
    };
    const moveWithoutFrom: JsonPatchOperation = {
      op: "move",
      path: "/merknad/en",
      value: "b",
    };
    const invalidPath: JsonPatchOperation = {
      op: "add",
      path: "merknad",
      value: "b",
    };

    expect(
      applyPatchSafely(doc, [unknown, moveWithoutFrom, invalidPath]),
    ).toEqual({
      newDocument: { merknad: { nb: "a" } },
      appliedOperations: [],
      skippedOperations: [unknown, moveWithoutFrom, invalidPath],
    });
  });

  test("drops a failing test operation without changing the document", () => {
    const doc: Doc = { merknad: { nb: "a" } };
    const ops: Operation[] = [{ op: "test", path: "/merknad/nb", value: "b" }];

    expect(applyPatchSafely(doc, ops)).toEqual({
      newDocument: { merknad: { nb: "a" } },
      appliedOperations: [],
      skippedOperations: ops,
    });
  });

  test("drops operations targeting prototype properties", () => {
    const doc: Doc = {};
    const ops: Operation[] = [
      { op: "add", path: "/__proto__/polluted", value: true },
    ];

    expect(applyPatchSafely(doc, ops).skippedOperations).toEqual(ops);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
