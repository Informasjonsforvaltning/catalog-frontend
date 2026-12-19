import { ActivityLogList } from "@catalog-frontend/ui";
import { getTranslateText, localization } from "@catalog-frontend/utils";
import { EnrichedUpdate } from "@concept-catalog/utils/activity-log";

type ConceptActivityLogProps = {
  catalogId: string;
  updates: EnrichedUpdate[];
};

export const ConceptActivityLog = ({
  catalogId,
  updates,
}: ConceptActivityLogProps) => (
  <ActivityLogList
    items={updates.map((update) => ({
      id: update.id,
      title:
        getTranslateText(update.concept?.anbefaltTerm?.navn) ||
        localization.concept.noName,
      href: `/catalogs/${catalogId}/concepts/${update.resourceId}`,
      datetime: update.datetime,
      personName: update.person?.name,
    }))}
  />
);
