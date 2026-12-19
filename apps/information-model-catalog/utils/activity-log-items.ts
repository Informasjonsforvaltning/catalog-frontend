import type { ActivityLogItem } from "@catalog-frontend/ui";
import type {
  InformationModel,
  ResourceHistoryEntry,
} from "@catalog-frontend/types";
import { getTranslateText, localization } from "@catalog-frontend/utils";

export const toActivityLogItems = (
  catalogId: string,
  entries: ResourceHistoryEntry[],
  informationModels: InformationModel[],
): ActivityLogItem[] => {
  const titles = new Map(
    informationModels.map((model) => [
      model.id,
      getTranslateText(model.content.title),
    ]),
  );

  return entries.map((entry) => ({
    id: entry.id,
    title: titles.get(entry.resourceId) || localization.noName,
    href: `/catalogs/${catalogId}/information-models/${entry.resourceId}`,
    datetime: entry.datetime,
    personName: entry.person.name ?? entry.person.email,
  }));
};
