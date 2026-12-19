"use client";

import { ReactNode } from "react";
import {
  CatalogTabItem,
  CatalogTabsLayout as SharedCatalogTabsLayout,
} from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";

export type CatalogTab = "informationModels" | "activityLog";

const tabs: CatalogTabItem<CatalogTab>[] = [
  {
    key: "informationModels",
    label: localization.informationModelCatalog.informationModels,
    path: "information-models",
  },
  {
    key: "activityLog",
    label: localization.activityLog.title,
    path: "activity-log",
  },
];

type Props = {
  catalogId: string;
  activeTab: CatalogTab;
  children: ReactNode;
};

export const CatalogTabsLayout = ({
  catalogId,
  activeTab,
  children,
}: Props) => (
  <SharedCatalogTabsLayout
    catalogId={catalogId}
    tabs={tabs}
    activeTab={activeTab}
  >
    {children}
  </SharedCatalogTabsLayout>
);
