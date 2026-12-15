import {
  Breadcrumbs,
  BreadcrumbType,
  DesignBanner,
} from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";
import {
  getCurrencies,
  getDatasetTypes,
  getDataThemes,
  getDistributionStatuses,
  getLegalResourceTypes,
  getFrequencies,
  getLicences,
  getLosThemes,
  getProvenanceActivityTypes,
  getQualityDimensions,
} from "@catalog-frontend/data-access";
import { datasetToBeCreatedTemplate } from "@dataset-catalog/components/dataset-form/utils/dataset-initial-values";
import { NewPage } from "./new-page-client";
import { withWriteProtectedPage } from "@dataset-catalog/utils/auth";
import { ApplicationProfile } from "@catalog-frontend/types";
import { Suspense } from "react";

const NewDatasetPage = withWriteProtectedPage(
  ({ catalogId }) => `/catalogs/${catalogId}/datasets/new`,
  async ({ catalogId }) => {
    const dataset = datasetToBeCreatedTemplate(ApplicationProfile.DCATAPNO);
    const searchEnv = process.env.FDK_SEARCH_SERVICE_BASE_URI ?? "";

    const [
      losThemesResponse,
      dataThemesResponse,
      datasetTypesResponse,
      provenanceActivityTypesResponse,
      frequenciesResponse,
      licenseResponse,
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
      distributionStatuses: distributionStatusResponse.distributionStatuses,
      legalResourceTypes: legalResourceTypeResponse.legalResourceTypes,
      currencies: currenciesResponse.currencies,
      qualityDimensions: qualityDimensionsResponse.qualityDimensions,
    };

    const breadcrumbList = [
      {
        href: `/catalogs/${catalogId}/datasets`,
        text: localization.catalogType.dataset,
      },
      {
        href: `/catalogs/${catalogId}/datasets/new`,
        text: localization.button.addDataset,
      },
    ] as BreadcrumbType[];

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
          <NewPage
            catalogId={catalogId}
            dataset={dataset}
            referenceData={referenceData}
            searchEnv={searchEnv}
          />
        </Suspense>
      </>
    );
  },
);

export default NewDatasetPage;
