import {
  InformationModelSearchFilters,
  InformationModelSearchRequest,
  InformationModelSearchSort,
  InformationModelSearchSortDirection,
  InformationModelSearchSortField,
} from "@catalog-frontend/types";

type UnknownRecord = Record<string, unknown>;

class InvalidShapeError extends Error {}

const invalid = (field: string): never => {
  throw new InvalidShapeError(field);
};

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === "string";

const isAbsent = (value: unknown): value is null | undefined =>
  value === undefined || value === null;

const toRecord = (value: unknown, field: string): UnknownRecord =>
  isRecord(value) ? value : invalid(field);

const MAX_QUERY_LENGTH = 1000;
const MIN_SIZE = 1;
const MAX_SIZE = 100;

const SORT_FIELDS: readonly InformationModelSearchSortField[] = [
  "RELEVANCE",
  "TITLE",
  "LAST_MODIFIED",
  "CREATED",
];

const SORT_DIRECTIONS: readonly InformationModelSearchSortDirection[] = [
  "ASC",
  "DESC",
];

const isSortField = (
  value: unknown,
): value is InformationModelSearchSortField =>
  SORT_FIELDS.some((field) => field === value);

const isSortDirection = (
  value: unknown,
): value is InformationModelSearchSortDirection =>
  SORT_DIRECTIONS.some((direction) => direction === value);

const toQuery = (value: unknown, field: string): string | undefined => {
  if (isAbsent(value)) {
    return undefined;
  }
  if (!isString(value) || value.length > MAX_QUERY_LENGTH) {
    return invalid(field);
  }
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

const toFilters = (
  value: unknown,
  field: string,
): InformationModelSearchFilters | undefined => {
  if (isAbsent(value)) {
    return undefined;
  }
  const record = toRecord(value, field);
  const filters: InformationModelSearchFilters = {};

  if (!isAbsent(record.published)) {
    if (typeof record.published !== "boolean") {
      return invalid(`${field}.published`);
    }
    filters.published = record.published;
  }

  if (!isAbsent(record.status)) {
    if (!Array.isArray(record.status) || !record.status.every(isString)) {
      return invalid(`${field}.status`);
    }
    if (record.status.length > 0) {
      filters.status = record.status;
    }
  }

  return Object.keys(filters).length > 0 ? filters : undefined;
};

const toSort = (
  value: unknown,
  field: string,
): InformationModelSearchSort | undefined => {
  if (isAbsent(value)) {
    return undefined;
  }
  const record = toRecord(value, field);
  if (!isSortField(record.field)) {
    return invalid(`${field}.field`);
  }
  if (isAbsent(record.direction)) {
    return { field: record.field };
  }
  return isSortDirection(record.direction)
    ? { field: record.field, direction: record.direction }
    : invalid(`${field}.direction`);
};

const toInteger = (value: unknown, field: string): number | undefined => {
  if (isAbsent(value)) {
    return undefined;
  }
  return typeof value === "number" && Number.isFinite(value)
    ? Math.trunc(value)
    : invalid(field);
};

const toPage = (value: unknown, field: string): number | undefined => {
  const page = toInteger(value, field);
  return page === undefined ? undefined : Math.max(0, page);
};

const toSize = (value: unknown, field: string): number | undefined => {
  const size = toInteger(value, field);
  return size === undefined
    ? undefined
    : Math.min(MAX_SIZE, Math.max(MIN_SIZE, size));
};

export const parseInformationModelSearchRequest = (
  value: unknown,
): InformationModelSearchRequest | null => {
  try {
    const body = toRecord(value, "body");
    const query = toQuery(body.query, "query");
    const filters = toFilters(body.filters, "filters");
    const sort = toSort(body.sort, "sort");
    const page = toPage(body.page, "page");
    const size = toSize(body.size, "size");
    return {
      ...(query !== undefined && { query }),
      ...(filters !== undefined && { filters }),
      ...(sort !== undefined && { sort }),
      ...(page !== undefined && { page }),
      ...(size !== undefined && { size }),
    };
  } catch (error) {
    if (error instanceof InvalidShapeError) {
      return null;
    }
    throw error;
  }
};
