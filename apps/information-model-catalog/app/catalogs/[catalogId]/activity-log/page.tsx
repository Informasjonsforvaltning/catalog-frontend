import { Alert } from "@digdir/designsystemet-react";
import {
  ActivityLogList,
  ActivityLogPagination,
  Breadcrumbs,
  BreadcrumbType,
  DesignBanner,
} from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";
import { withReadProtectedPage } from "@information-model-catalog/utils/auth";
import { getInformationModelActivityLogData } from "@information-model-catalog/utils/activity-log";
import { CatalogTabsLayout } from "@information-model-catalog/components/catalog-tabs-layout";

const toPageNumber = (value: string | string[] | undefined): number => {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page >= 0 ? page : 0;
};

const ActivityLogPage = withReadProtectedPage(
  ({ catalogId }) => `/catalogs/${catalogId}/activity-log`,
  async ({ catalogId, session, searchParams }) => {
    const currentPage = toPageNumber(searchParams.page);
    const { items, totalPages, failed } =
      await getInformationModelActivityLogData(
        catalogId,
        session.accessToken,
        currentPage,
      );

    const breadcrumbList: BreadcrumbType[] = [
      {
        href: `/catalogs/${catalogId}/information-models`,
        text: localization.catalogType.informationModel,
      },
      {
        href: `/catalogs/${catalogId}/activity-log`,
        text: localization.activityLog.title,
      },
    ];

    return (
      <>
        <Breadcrumbs
          breadcrumbList={breadcrumbList}
          catalogPortalUrl={`${process.env.CATALOG_PORTAL_BASE_URI}/catalogs`}
        />
        <DesignBanner
          title={localization.catalogType.informationModel}
          catalogId={catalogId}
        />
        <CatalogTabsLayout catalogId={catalogId} activeTab="activityLog">
          {failed ? (
            <Alert data-color="warning" data-size="sm">
              {localization.history.fetchFailed}
            </Alert>
          ) : (
            <>
              <ActivityLogList
                items={items}
                data-testid="information-model-activity-log"
              />
              <ActivityLogPagination
                basePath={`/catalogs/${catalogId}/activity-log`}
                totalPages={totalPages}
                currentPage={currentPage}
              />
            </>
          )}
        </CatalogTabsLayout>
      </>
    );
  },
);

export default ActivityLogPage;
