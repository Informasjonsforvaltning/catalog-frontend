import {
  InformationModel,
  InformationModelFormValues,
  InformationModelRegistration,
} from "@catalog-frontend/types";
import {
  normalizeVersion,
  parseVersion,
  versionToString,
} from "@catalog-frontend/utils";
import { compare, Operation } from "fast-json-patch";
import { toMutableInformationModelValues } from "./to-mutable-information-model-values";

const CONTENT_PATH = "/content";
const VERSION_NUMBER_PATH = "/version/number";

/** Flattens a backend information model into the values the form edits. */
export const toInformationModelFormValues = (
  model: InformationModel,
): InformationModelFormValues => ({
  ...model.content,
  version: parseVersion(model.version?.number),
});

/** Builds the body that registers an information model from form values. */
export const toInformationModelRegistration = (
  values: InformationModelFormValues,
): InformationModelRegistration => {
  const version = normalizeVersion(values.version);
  return {
    ...(version ? { version: { number: versionToString(version) } } : {}),
    content: toMutableInformationModelValues(values),
  };
};

const underContent = (operation: Operation): Operation =>
  "from" in operation
    ? {
        ...operation,
        path: `${CONTENT_PATH}${operation.path}`,
        from: `${CONTENT_PATH}${operation.from}`,
      }
    : { ...operation, path: `${CONTENT_PATH}${operation.path}` };

export const toInformationModelPatch = (
  initial: InformationModel,
  values: InformationModelFormValues,
): Operation[] => {
  const operations = compare(
    toMutableInformationModelValues(initial.content),
    toMutableInformationModelValues(values),
  ).map(underContent);

  const version = normalizeVersion(values.version);
  const number = version ? versionToString(version) : null;
  if (number && number !== initial.version.number) {
    operations.push({
      op: "replace",
      path: VERSION_NUMBER_PATH,
      value: number,
    });
  }
  return operations;
};
