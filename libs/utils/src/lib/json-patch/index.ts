import jsonpatch, { Operation } from "fast-json-patch";
import { JsonPatchOperation } from "@catalog-frontend/types";

type PatchOperationInput = {
  op: string;
  path: string;
  value?: unknown;
  from?: string;
};

export type SafePatchResult<T, O> = {
  newDocument: T;
  appliedOperations: O[];
  skippedOperations: O[];
};

const toOperation = (input: PatchOperationInput): Operation | undefined => {
  const { op, path, value, from } = input;
  switch (op) {
    case "add":
    case "replace":
    case "test":
      return { op, path, value };
    case "remove":
      return { op, path };
    case "move":
    case "copy":
      return typeof from === "string" ? { op, path, from } : undefined;
    default:
      return undefined;
  }
};

/**
 * Applies JSON Patch operations to a copy of the document,
 * and drops every operation that cannot be applied.
 */
export const applyPatchSafely = <
  T,
  O extends Operation | JsonPatchOperation = Operation | JsonPatchOperation,
>(
  document: T,
  operations: ReadonlyArray<O>,
): SafePatchResult<T, O> => {
  let newDocument: T = jsonpatch.deepClone(document);
  const appliedOperations: O[] = [];
  const skippedOperations: O[] = [];

  for (const input of operations) {
    const operation = toOperation(jsonpatch.deepClone(input));
    if (!operation) {
      skippedOperations.push(input);
      continue;
    }

    try {
      newDocument = jsonpatch.applyOperation(
        newDocument,
        operation,
        true,
        false,
      ).newDocument;
      appliedOperations.push(input);
    } catch {
      skippedOperations.push(input);
    }
  }

  if (skippedOperations.length > 0) {
    console.warn(
      `Skipped ${skippedOperations.length} JSON Patch operation(s) that could not be applied: ${skippedOperations
        .map(({ op, path }) => `${op} ${path}`)
        .join(", ")}`,
    );
  }

  return { newDocument, appliedOperations, skippedOperations };
};
