import {
  Breadcrumbs,
  BreadcrumbType,
  DesignBanner,
} from "@catalog-frontend/ui";
import {
  getTranslateText,
  localization,
  validUUID,
} from "@catalog-frontend/utils";
import {
  getCurrencies,
  getDatasetTypes,
  getDataThemes,
  getFrequencies,
  getLicences,
  getLosThemes,
  getProvenanceActivityTypes,
  getMobilityThemes,
  getMobilityDataStandards,
  getMobilityRights,
  getDistributionStatuses,
  getLegalResourceTypes,
  getQualityDimensions,
} from "@catalog-frontend/data-access";
import { getDatasetById } from "@dataset-catalog/app/actions/actions";
import { EditPage } from "./edit-page-client";
import { withWriteProtectedPage } from "@dataset-catalog/utils/auth";
import { redirect, RedirectType } from "next/navigation";
import { Suspense } from "react";

const EditDatasetPage = withWriteProtectedPage(
  ({ catalogId, datasetId }) =>
    `/catalogs/${catalogId}/datasets/${datasetId}/edit`,
  async ({ catalogId, datasetId }) => {
    const searchEnv = process.env.FDK_SEARCH_SERVICE_BASE_URI ?? "";

    if (!datasetId || !validUUID(datasetId)) {
      return redirect("/catalogs/notfound", RedirectType.replace);
    }
    const dataset = await getDatasetById(catalogId, datasetId);

    const [
      losThemesResponse,
      dataThemesResponse,
      datasetTypesResponse,
      provenanceActivityTypesResponse,
      frequenciesResponse,
      licenseResponse,
      mobilityThemesResponse,
      mobilityDataStandardResponse,
      mobilityRightsResponse,
      distributionStatusResponse,
      legalResourceTypeResponse,
      currenciesResponse,
      qualityDimensionsResponse,
    ] = await Promise.all([
      getLosThemes(),
      getDataThemes(),
      getDatasetTypes(),
      getProvenanceActivityTypes(),
      getFrequencies(),
      getLicences(),
      getMobilityThemes(),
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
      datasetTypes: datasetTypesResponse.datasetTypes,
      provenanceActivityTypes:
        provenanceActivityTypesResponse.provenanceActivityTypes,
      frequencies: frequenciesResponse.frequencies,
      openLicenses: licenseResponse.licences,
      mobilityThemes: mobilityThemesResponse.mobilityThemes,
      mobilityDataStandards: mobilityDataStandardResponse.mobilityDataStandards,
      mobilityRights: mobilityRightsResponse.mobilityConditions,
      distributionStatuses: distributionStatusResponse.distributionStatuses,
      legalResourceTypes: legalResourceTypeResponse.legalResourceTypes,
      currencies: currenciesResponse.currencies,
      qualityDimensions: qualityDimensionsResponse.qualityDimensions,
    };

    const breadcrumbList: BreadcrumbType[] = [
      {
        href: `/catalogs/${catalogId}/datasets`,
        text: localization.catalogType.dataset,
      },
      {
        href: `/catalogs/${catalogId}/datasets/${datasetId}`,
        text: getTranslateText(dataset.title),
      },
      {
        href: `/catalogs/${catalogId}/datasets/${datasetId}/edit`,
        text: localization.edit,
      },
    ];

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
        <Suspense>
          <EditPage
            dataset={dataset}
            referenceData={referenceData}
            searchEnv={searchEnv}
          />
        </Suspense>
      </>
    );
  },
);

export default EditDatasetPage;
