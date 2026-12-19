export type HistoryPaging = {
  page: number;
  size: number;
};

export const MAX_HISTORY_PAGE_SIZE = 100;

const parseNonNegativeInteger = (value: string | null): number | null => {
  if (value === null) return null;
  if (!/^\d+$/.test(value)) return Number.NaN;
  return Number(value);
};

export const parseHistoryPaging = (
  searchParams: URLSearchParams,
  defaultSize: number,
): HistoryPaging | null => {
  const page = parseNonNegativeInteger(searchParams.get("page")) ?? 0;
  const size = parseNonNegativeInteger(searchParams.get("size")) ?? defaultSize;

  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(size)) return null;
  if (size < 1 || size > MAX_HISTORY_PAGE_SIZE) return null;

  return { page, size };
};
