import {
  Breadcrumbs,
  BreadcrumbType,
  DesignBanner,
} from "@catalog-frontend/ui";
import { getDatasetById } from "../../../../actions/actions";
import {
  getTranslateText,
  hasOrganizationWritePermission,
  localization,
  validUUID,
} from "@catalog-frontend/utils";
import {
  getAllDatasetSeries,
  getCurrencies,
  getDatasetTypes,
  getDataThemes,
  getDistributionStatuses,
  getLegalResourceTypes,
  getFrequencies,
  getLicences,
  getLosThemes,
  getMobilityDataStandards,
  getMobilityRights,
  getMobilityThemes,
  getProvenanceActivityTypes,
  getQualityDimensions,
} from "@catalog-frontend/data-access";
import DatasetDetailsPageClient from "./dataset-details-page-client";
import { withReadProtectedPage } from "@dataset-catalog/utils/auth";
import { redirect, RedirectType } from "next/navigation";

const DatasetDetailPage = withReadProtectedPage(
  ({ catalogId, datasetId }) => `/catalogs/${catalogId}/datasets/${datasetId}`,
  async ({ catalogId, datasetId, session }) => {
    if (!datasetId || !validUUID(datasetId)) {
      return redirect("/catalogs/notfound", RedirectType.replace);
    }
    const dataset = await getDatasetById(catalogId, datasetId);

    const searchEnv = process.env.FDK_SEARCH_SERVICE_BASE_URI ?? "";
    const referenceDataEnv = process.env.FDK_BASE_URI ?? "";

    const hasWritePermission = hasOrganizationWritePermission(
      session.accessToken,
      catalogId,
    );

    const breadcrumbList = [
      {
        href: `/catalogs/${catalogId}/datasets`,
        text: localization.catalogType.dataset,
      },
      {
        href: `/catalogs/${catalogId}/datasets/${datasetId}`,
        text: dataset && getTranslateText(dataset?.title),
      },
    ] as BreadcrumbType[];

    const [
      losThemesResponse,
      dataThemesResponse,
      mobilityThemesResponse,
      datasetTypesResponse,
      provenanceActivityTypesResponse,
      frequenciesResponse,
      licenseResponse,
      mobilityDataStandardResponse,
      mobilityRightsResponse,
      distributionStatusResponse,
      legalResourceTypeResponse,
      currenciesResponse,
      qualityDimensionsResponse,
    ] = await Promise.all([
      getLosThemes(),
      getDataThemes(),
      getMobilityThemes(),
      getDatasetTypes(),
      getProvenanceActivityTypes(),
      getFrequencies(),
      getLicences(),
      getMobilityDataStandards(),
      getMobilityRights(),
      getDistributionStatuses(),
      getLegalResourceTypes(),
      getCurrencies(),
      getQualityDimensions(),
    ]);

    const referenceData = {
      losThemes: losThemesResponse.losNodes,
      dataThemes: dataThemesResponse.dataThemes,
      mobilityThemes: mobilityThemesResponse.mobilityThemes,
      datasetTypes: datasetTypesResponse.datasetTypes,
      provenanceActivityTypes:
        provenanceActivityTypesResponse.provenanceActivityTypes,
      frequencies: frequenciesResponse.frequencies,
      openLicenses: licenseResponse.licences,
      mobilityDataStandards: mobilityDataStandardResponse.mobilityDataStandards,
      mobilityRights: mobilityRightsResponse.mobilityConditions,
      distributionStatuses: distributionStatusResponse.distributionStatuses,
      legalResourceTypes: legalResourceTypeResponse.legalResourceTypes,
      currencies: currenciesResponse.currencies,
      qualityDimensions: qualityDimensionsResponse.qualityDimensions,
    };

    const datasetSeries = await getAllDatasetSeries(
      catalogId,
      session.accessToken,
    ).then((res) => res.json());

    return (
      <>
        <Breadcrumbs
          breadcrumbList={breadcrumbList}
          catalogPortalUrl={`${process.env.CATALOG_PORTAL_BASE_URI}/catalogs`}
        />
        <DesignBanner
          catalogId={catalogId}
          title={localization.catalogType.dataset}
        />
        <div className="container">
          {dataset && (
            <DatasetDetailsPageClient
              dataset={dataset}
              catalogId={catalogId}
              datasetId={datasetId}
              hasWritePermission={hasWritePermission}
              searchEnv={searchEnv}
              referenceDataEnv={referenceDataEnv}
              referenceData={referenceData}
              datasetSeries={datasetSeries}
            />
          )}
        </div>
      </>
    );
  },
);

export default DatasetDetailPage;
