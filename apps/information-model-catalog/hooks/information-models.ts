"use client";

import {
  InformationModelSearchPage,
  InformationModelSearchRequest,
  ResourceHistoryPage,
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

export const informationModelHistoryQueryKey = "informationModelHistory";

export const HISTORY_PAGE_SIZE = 10;

export const useGetInformationModelHistory = ({
  catalogId,
  informationModelId,
  page,
}: {
  catalogId: string;
  informationModelId: string;
  page: number;
}) =>
  useQuery<ResourceHistoryPage, InformationModelApiError>({
    queryKey: [
      informationModelHistoryQueryKey,
      catalogId,
      informationModelId,
      page,
    ],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(page - 1),
        size: String(HISTORY_PAGE_SIZE),
      });
      const response = await fetch(
        `/api/catalogs/${encodeURIComponent(catalogId)}/information-models/${encodeURIComponent(informationModelId)}/history?${query.toString()}`,
      );
      if (!response.ok) {
        throw new InformationModelApiError(
          `Failed to get information model history: ${response.status}`,
          response.status,
        );
      }
      return response.json();
    },
    placeholderData: keepPreviousData,
    enabled: Boolean(catalogId && informationModelId),
  });
