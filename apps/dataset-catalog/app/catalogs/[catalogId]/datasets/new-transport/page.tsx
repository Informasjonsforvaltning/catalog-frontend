import {
  Breadcrumbs,
  BreadcrumbType,
  DesignBanner,
} from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";
import {
  getCurrencies,
  getDatasetTypes,
  getMobilityThemes,
  getFrequencies,
  getLicences,
  getProvenanceActivityTypes,
  getDataThemes,
  getLosThemes,
  getMobilityDataStandards,
  getMobilityRights,
  getDistributionStatuses,
  getLegalResourceTypes,
  getQualityDimensions,
} from "@catalog-frontend/data-access";
import { datasetToBeCreatedTemplate } from "@dataset-catalog/components/dataset-form/utils/dataset-initial-values";
import { NewPage } from "./new-page-client";
import { withWriteProtectedPage } from "@dataset-catalog/utils/auth";
import { ApplicationProfile } from "@catalog-frontend/types";

const NewTransportDatasetPage = withWriteProtectedPage(
  ({ catalogId }) => `/catalogs/${catalogId}/datasets/new`,
  async ({ catalogId }) => {
    const dataset = datasetToBeCreatedTemplate(
      ApplicationProfile.MOBILITYDCATAP,
    );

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

    const breadcrumbList: BreadcrumbType[] = [
      {
        href: `/catalogs/${catalogId}/datasets`,
        text: localization.catalogType.dataset,
      },
      {
        href: `/catalogs/${catalogId}/datasets/new-transport`,
        text: localization.button.addMobilityDataset,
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
        <NewPage
          catalogId={catalogId}
          dataset={dataset}
          referenceData={referenceData}
          searchEnv={process.env.FDK_SEARCH_SERVICE_BASE_URI ?? ""}
        />
      </>
    );
  },
);

export default NewTransportDatasetPage;
