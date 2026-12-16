import {
  InformationModelSearchFilters,
  InformationModelSearchRequest,
  InformationModelSearchSort,
} from "@catalog-frontend/types";

export interface InformationModelSearchState {
  searchTerm?: string | null;
  filterStatus?: string[] | null;
  filterPublicationState?: string[] | null;
  sortValue?: string | null;
  page?: number | null;
}

const toSort = (
  sortValue: string | null | undefined,
): InformationModelSearchSort | undefined => {
  switch (sortValue) {
    case "relevance":
      return { field: "RELEVANCE" };
    case "titleAsc":
      return { field: "TITLE", direction: "ASC" };
    case "titleDesc":
      return { field: "TITLE", direction: "DESC" };
    case "lastChanged":
      return { field: "LAST_MODIFIED", direction: "DESC" };
    default:
      return undefined;
  }
};

const toPublished = (
  publicationState: string[] | null | undefined,
): boolean | undefined => {
  const selected = new Set(publicationState ?? []);
  const published = selected.has("published");
  const unpublished = selected.has("unpublished");
  return published === unpublished ? undefined : published;
};

const toFilters = (
  state: InformationModelSearchState,
): InformationModelSearchFilters | undefined => {
  const published = toPublished(state.filterPublicationState);
  const status = state.filterStatus ?? [];
  const filters: InformationModelSearchFilters = {
    ...(published !== undefined && { published }),
    ...(status.length > 0 && { status }),
  };
  return Object.keys(filters).length > 0 ? filters : undefined;
};

export const toSearchRequest = (
  state: InformationModelSearchState,
  size: number,
): InformationModelSearchRequest => {
  const query = state.searchTerm?.trim();
  const filters = toFilters(state);
  const sort = toSort(state.sortValue);
  return {
    ...(query && { query }),
    ...(filters && { filters }),
    ...(sort && { sort }),
    page: Math.max(0, state.page ?? 0),
    size,
  };
};
