import {
  DataTheme,
  Licence,
  LosTheme,
  MobilityTheme,
  QualityDimension,
  ReferenceDataCode,
} from "@catalog-frontend/types";

export const getDatasetTypes = async (): Promise<{
  datasetTypes: ReferenceDataCode[];
}> => {
  const path = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/dataset-types`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(path, options);
  return response.json();
};

export const getDistributionStatuses = async (): Promise<{
  distributionStatuses: ReferenceDataCode[];
}> => {
  const path = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/distribution-statuses`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
    cache: "no-cache" as RequestCache,
  };
  const response = await fetch(path, options);
  return response.json();
};

export const getLegalResourceTypes = async (): Promise<{
  legalResourceTypes: ReferenceDataCode[];
}> => {
  const path = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/digdir/legal-resource-types`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(path, options);
  return response.json();
};

export const getProductStatuses = async (): Promise<{
  productStatuses: ReferenceDataCode[];
}> => {
  const path = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/product-statuses`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
    cache: "no-cache" as RequestCache,
  };
  const response = await fetch(path, options);
  return response.json();
};

export const getLosThemes = async (): Promise<{
  losNodes: LosTheme[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/los/themes-and-words`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getDataThemes = async (): Promise<{ dataThemes: DataTheme[] }> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/data-themes`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getMobilityThemes = async (): Promise<{
  mobilityThemes: MobilityTheme[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/mobility/themes`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getMobilityDataStandards = async (): Promise<{
  mobilityDataStandards: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/mobility/data-standards`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getMobilityRights = async (): Promise<{
  mobilityConditions: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/mobility/conditions-for-access-and-usage`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getFrequencies = async (): Promise<{
  frequencies: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/frequencies`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getOpenLicenses = async (): Promise<{
  openLicenses: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/open-licenses`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getLicences = async (): Promise<{
  licences: Licence[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/licences`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  const data: { licences: Licence[] } = await response.json();
  return { licences: data.licences.filter((licence) => !licence.deprecated) };
};

export const getProvenanceActivityTypes = async (): Promise<{
  provenanceActivityTypes: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/digdir/provenance-activity-types`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getAccessRights = async (): Promise<{
  accessRights: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/access-rights`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getPlannedAvailabilities = async (): Promise<{
  plannedAvailabilities: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/planned-availabilities`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getCurrencies = async (): Promise<{
  currencies: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/currencies`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getQualityDimensions = async (): Promise<{
  qualityDimensions: QualityDimension[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/digdir/quality-dimensions`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getMainActivities = async (): Promise<{
  mainActivities: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/eu/main-activities`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};

export const getEvidenceTypes = async (): Promise<{
  evidenceTypes: ReferenceDataCode[];
}> => {
  const resource = `${process.env.REFERENCE_DATA_BASE_URI}/reference-data/digdir/evidence-types`;
  const options = {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  };
  const response = await fetch(resource, options);
  return response.json();
};
