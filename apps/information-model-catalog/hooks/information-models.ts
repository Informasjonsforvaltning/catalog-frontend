"use client";

import {
  InformationModelSearchPage,
  InformationModelSearchRequest,
} from "@catalog-frontend/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export class InformationModelApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "InformationModelApiError";
  }
}

export const searchInformationModelsQueryKey = "searchInformationModels";

export const useSearchInformationModels = (
  catalogId: string,
  searchRequest: InformationModelSearchRequest,
) =>
  useQuery<InformationModelSearchPage, InformationModelApiError>({
    queryKey: [searchInformationModelsQueryKey, catalogId, searchRequest],
    queryFn: async () => {
      const response = await fetch(
        `/api/catalogs/${encodeURIComponent(catalogId)}/information-models/search`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(searchRequest),
        },
      );
      if (!response.ok) {
        throw new InformationModelApiError(
          `Failed to search information models: ${response.status}`,
          response.status,
        );
      }
      return response.json();
    },
    placeholderData: keepPreviousData,
    enabled: Boolean(catalogId),
  });
