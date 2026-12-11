import {
  InformationModelContactPoint,
  InformationModelContent,
  InformationModelRegistration,
  LocalizedStrings,
  ModelDocument,
  ResourceRelation,
} from "@catalog-frontend/types";

type UnknownRecord = Record<string, unknown>;

class InvalidShapeError extends Error {}

const invalid = (field: string): never => {
  throw new InvalidShapeError(field);
};

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === "string";

const SEMVER_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const isAbsent = (value: unknown): value is null | undefined =>
  value === undefined || value === null;

const toRecord = (value: unknown, field: string): UnknownRecord =>
  isRecord(value) ? value : invalid(field);

const toArray = (value: unknown, field: string): unknown[] =>
  Array.isArray(value) ? value : invalid(field);

const toOptionalString = (
  value: unknown,
  field: string,
): string | null | undefined =>
  isAbsent(value) || isString(value) ? value : invalid(field);

const toOptionalStringOrUndefined = (
  value: unknown,
  field: string,
): string | undefined => toOptionalString(value, field) ?? undefined;

const toLocalizedStrings = (
  value: unknown,
  field: string,
): LocalizedStrings => {
  const result: LocalizedStrings = {};
  for (const [language, text] of Object.entries(toRecord(value, field))) {
    if (text === undefined) {
      continue;
    }
    if (isString(text) || (Array.isArray(text) && text.every(isString))) {
      result[language] = text;
    } else {
      invalid(`${field}.${language}`);
    }
  }
  return result;
};

const toOptionalLocalizedStrings = (
  value: unknown,
  field: string,
): LocalizedStrings | null | undefined =>
  isAbsent(value) ? value : toLocalizedStrings(value, field);

const toOptionalArray = <T>(
  value: unknown,
  field: string,
  toItem: (item: unknown, field: string) => T,
): T[] | null | undefined =>
  isAbsent(value)
    ? value
    : toArray(value, field).map((item, index) =>
        toItem(item, `${field}[${index}]`),
      );

const toContactPoint = (
  value: unknown,
  field: string,
): InformationModelContactPoint => {
  const record = toRecord(value, field);
  return {
    name: toOptionalLocalizedStrings(record.name, `${field}.name`) ?? undefined,
    email: toOptionalStringOrUndefined(record.email, `${field}.email`),
    telephone: toOptionalStringOrUndefined(
      record.telephone,
      `${field}.telephone`,
    ),
    url: toOptionalStringOrUndefined(record.url, `${field}.url`),
  };
};

const toResourceRelation = (
  value: unknown,
  field: string,
): ResourceRelation => {
  const record = toRecord(value, field);
  return {
    type: toOptionalStringOrUndefined(record.type, `${field}.type`),
    source: toOptionalStringOrUndefined(record.source, `${field}.source`),
  };
};

const toModelDocument = (value: unknown, field: string): ModelDocument => {
  const record = toRecord(value, field);
  return {
    title:
      toOptionalLocalizedStrings(record.title, `${field}.title`) ?? undefined,
    language: toOptionalString(record.language, `${field}.language`),
    format: toOptionalString(record.format, `${field}.format`),
    seeAlso: toOptionalString(record.seeAlso, `${field}.seeAlso`),
  };
};

const toOptionalVersionNumber = (
  value: unknown,
  field: string,
): { number: string } | null | undefined => {
  if (isAbsent(value)) {
    return value;
  }
  const { number } = toRecord(value, field);
  return isString(number) && SEMVER_PATTERN.test(number)
    ? { number }
    : invalid(`${field}.number`);
};

const hasText = (strings: LocalizedStrings) =>
  Object.values(strings).some((text) =>
    Array.isArray(text) ? text.some(Boolean) : Boolean(text),
  );

const toContent = (value: unknown, field: string): InformationModelContent => {
  const content = toRecord(value, field);
  const title = toLocalizedStrings(content.title, `${field}.title`);
  if (!hasText(title)) {
    return invalid(`${field}.title`);
  }
  const optionalString = (key: string) =>
    toOptionalString(content[key], `${field}.${key}`);
  return {
    title,
    description: toOptionalLocalizedStrings(
      content.description,
      `${field}.description`,
    ),
    contactPoints: toOptionalArray(
      content.contactPoints,
      `${field}.contactPoints`,
      toContactPoint,
    ),
    status: optionalString("status"),
    homepage: optionalString("homepage"),
    creator: optionalString("creator"),
    subjects: toOptionalArray(
      content.subjects,
      `${field}.subjects`,
      (item, itemField) => (isString(item) ? item : invalid(itemField)),
    ),
    relations: toOptionalArray(
      content.relations,
      `${field}.relations`,
      toResourceRelation,
    ),
    hasFormat: toOptionalArray(
      content.hasFormat,
      `${field}.hasFormat`,
      toModelDocument,
    ),
    issued: optionalString("issued"),
    modified: optionalString("modified"),
  };
};

/**
 * Parses an untrusted request body into an `InformationModelRegistration`
 * (`{ version?: { number: "major.minor.patch" }, content: { ... } }`).
 *
 * Only known fields are kept. Returns `null` if any field has the wrong type,
 * or if the content title has no text in any language (the same rule the form applies).
 */
export const parseInformationModelRegistration = (
  value: unknown,
): InformationModelRegistration | null => {
  try {
    const body = toRecord(value, "body");
    const version = toOptionalVersionNumber(body.version, "version");
    const content = toContent(body.content, "content");
    return version ? { version, content } : { content };
  } catch (error) {
    if (error instanceof InvalidShapeError) {
      return null;
    }
    throw error;
  }
};
