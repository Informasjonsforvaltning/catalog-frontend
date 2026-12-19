"use client";

import { ReactNode } from "react";
import {
  CatalogTabItem,
  CatalogTabsLayout as SharedCatalogTabsLayout,
} from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";

export type CatalogTab = "concepts" | "changeRequests" | "activityLog";

const tabs: CatalogTabItem<CatalogTab>[] = [
  { key: "concepts", label: localization.concept.concepts, path: "concepts" },
  {
    key: "changeRequests",
    label: localization.changeRequest.changeRequest,
    path: "change-requests",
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

export default CatalogTabsLayout;
