import type { ActivityLogItem } from "@catalog-frontend/ui";
import type {
  InformationModel,
  ResourceHistoryPage,
} from "@catalog-frontend/types";
import {
  getAllInformationModels,
  getInformationModelCatalogHistory,
} from "@catalog-frontend/data-access";
import { toActivityLogItems } from "./activity-log-items";

export const ACTIVITY_LOG_PAGE_SIZE = 20;

export type InformationModelActivityLogData = {
  items: ActivityLogItem[];
  totalPages: number;
  failed: boolean;
};

export const getInformationModelActivityLogData = async (
  catalogId: string,
  accessToken: string,
  page: number,
): Promise<InformationModelActivityLogData> => {
  const [historyResponse, informationModelsResponse] = await Promise.all([
    getInformationModelCatalogHistory(
      catalogId,
      accessToken,
      page,
      ACTIVITY_LOG_PAGE_SIZE,
    ),
    getAllInformationModels(catalogId, accessToken),
  ]);

  if (!historyResponse.ok) {
    console.error(
      "[INFORMATION MODEL ACTIVITY LOG] History call failed with status:",
      historyResponse.status,
    );
    return { items: [], totalPages: 0, failed: true };
  }

  const history: ResourceHistoryPage = await historyResponse.json();
  const informationModels: InformationModel[] = informationModelsResponse.ok
    ? await informationModelsResponse.json()
    : [];

  return {
    items: toActivityLogItems(catalogId, history.hits, informationModels),
    totalPages: history.page.totalPages,
    failed: false,
  };
};
