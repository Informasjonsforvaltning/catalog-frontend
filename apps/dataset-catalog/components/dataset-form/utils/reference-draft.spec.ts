import { applyReferenceDraft, parseReferenceDraft } from "./reference-draft";

const SEE_ALSO = "http://www.w3.org/2000/01/rdf-schema#seeAlso";
const REPLACES = "http://purl.org/dc/terms/replaces";
const DATASET_A = "https://example.com/datasets/a";
const DATASET_B = "https://example.com/datasets/b";
const DATASET_C = "https://example.com/datasets/c";

const referenceA = { referenceType: SEE_ALSO, source: DATASET_A };
const referenceB = { referenceType: SEE_ALSO, source: DATASET_B };
const referenceC = { referenceType: REPLACES, source: DATASET_C };

describe("parseReferenceDraft", () => {
  it("reads a batch of references", () => {
    expect(
      parseReferenceDraft({ references: [referenceA, referenceB], index: 2 }),
    ).toEqual({ references: [referenceA, referenceB], index: 2 });
  });

  it("reads a single reference stored by the edit modal or older versions", () => {
    expect(parseReferenceDraft({ reference: referenceA, index: 0 })).toEqual({
      references: [referenceA],
      index: 0,
    });
  });

  it("reads a partly filled reference", () => {
    expect(
      parseReferenceDraft({
        references: [{ referenceType: SEE_ALSO, source: "" }],
        index: 0,
      }),
    ).toEqual({
      references: [{ referenceType: SEE_ALSO, source: "" }],
      index: 0,
    });
  });

  it.each([
    ["no value", undefined],
    ["a string", "reference"],
    ["a missing index", { references: [referenceA] }],
    ["a negative index", { references: [referenceA], index: -1 }],
    ["a fractional index", { references: [referenceA], index: 1.5 }],
    ["references that are not a list", { references: referenceA, index: 0 }],
    [
      "a reference with a non-string field",
      { references: [{ referenceType: 1, source: DATASET_A }], index: 0 },
    ],
    ["neither reference nor references", { index: 0 }],
  ])("rejects %s", (_, values) => {
    expect(parseReferenceDraft(values)).toBeUndefined();
  });
});

describe("applyReferenceDraft", () => {
  it("appends new references at the end", () => {
    expect(
      applyReferenceDraft([referenceA], {
        references: [referenceB, referenceC],
        index: 1,
      }),
    ).toEqual([referenceA, referenceB, referenceC]);
  });

  it("replaces an edited reference", () => {
    expect(
      applyReferenceDraft([referenceA, referenceB], {
        references: [referenceC],
        index: 0,
      }),
    ).toEqual([referenceC, referenceB]);
  });

  it("adds references when there are none yet", () => {
    expect(
      applyReferenceDraft(undefined, {
        references: [referenceA, referenceB],
        index: 0,
      }),
    ).toEqual([referenceA, referenceB]);
  });

  it("appends instead of leaving gaps when the index is past the end", () => {
    expect(
      applyReferenceDraft([referenceA], { references: [referenceB], index: 5 }),
    ).toEqual([referenceA, referenceB]);
  });

  it("does not change the given list", () => {
    const references = [referenceA];
    applyReferenceDraft(references, { references: [referenceB], index: 1 });
    expect(references).toEqual([referenceA]);
  });

  it("skips new references that already exist", () => {
    expect(
      applyReferenceDraft([referenceA], {
        references: [referenceA, referenceB],
        index: 1,
      }),
    ).toEqual([referenceA, referenceB]);
  });

  it("skips references repeated within the draft", () => {
    expect(
      applyReferenceDraft([], {
        references: [referenceA, referenceA],
        index: 0,
      }),
    ).toEqual([referenceA]);
  });

  it("keeps the original when an edit duplicates another reference", () => {
    expect(
      applyReferenceDraft([referenceA, referenceB], {
        references: [referenceB],
        index: 0,
      }),
    ).toEqual([referenceA, referenceB]);
  });

  it("keeps incomplete references", () => {
    const incomplete = { referenceType: SEE_ALSO, source: "" };
    expect(
      applyReferenceDraft([incomplete], { references: [incomplete], index: 1 }),
    ).toEqual([incomplete, incomplete]);
  });
});
