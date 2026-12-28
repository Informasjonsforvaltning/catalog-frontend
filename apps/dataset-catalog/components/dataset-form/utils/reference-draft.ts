import { Reference } from "@catalog-frontend/types";

export type ReferenceDraft = {
  references: Reference[];
  index: number;
};

type SingleReferenceDraft = {
  reference: Reference;
  index: number;
};

export type StoredReferenceDraft = ReferenceDraft | SingleReferenceDraft;

const isOptionalString = (value: unknown) =>
  value === undefined || typeof value === "string";

const isReference = (value: unknown): value is Reference =>
  typeof value === "object" &&
  value !== null &&
  (!("referenceType" in value) || isOptionalString(value.referenceType)) &&
  (!("source" in value) || isOptionalString(value.source));

export const parseReferenceDraft = (
  values: unknown,
): ReferenceDraft | undefined => {
  if (
    typeof values !== "object" ||
    values === null ||
    !("index" in values) ||
    typeof values.index !== "number" ||
    !Number.isInteger(values.index) ||
    values.index < 0
  ) {
    return undefined;
  }

  const { index } = values;

  if ("references" in values) {
    return Array.isArray(values.references) &&
      values.references.every(isReference)
      ? { references: values.references, index }
      : undefined;
  }

  if ("reference" in values && isReference(values.reference)) {
    return { references: [values.reference], index };
  }

  return undefined;
};

export const isSameReference = (
  a: Reference | undefined,
  b: Reference | undefined,
) =>
  Boolean(a?.referenceType && a.source) &&
  a?.referenceType === b?.referenceType &&
  a?.source === b?.source;

export const applyReferenceDraft = (
  references: Reference[] | undefined,
  draft: ReferenceDraft,
): Reference[] => {
  const current = references ?? [];

  if (draft.index >= current.length) {
    return draft.references.reduce<Reference[]>(
      (result, reference) =>
        result.some((existing) => isSameReference(existing, reference))
          ? result
          : [...result, reference],
      current,
    );
  }

  const [edited] = draft.references;
  const isDuplicate = current.some(
    (reference, i) => i !== draft.index && isSameReference(reference, edited),
  );

  return edited && !isDuplicate
    ? current.map((reference, i) => (i === draft.index ? edited : reference))
    : [...current];
};
