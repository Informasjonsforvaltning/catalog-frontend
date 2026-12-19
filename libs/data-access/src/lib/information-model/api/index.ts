"use server";

import {
  InformationModelRegistration,
  InformationModelSearchRequest,
} from "@catalog-frontend/types";
import { Operation } from "fast-json-patch";
import {
  validateInformationModelID,
  validateOrganizationNumber,
  validateAndEncodeUrlSafe,
} from "@catalog-frontend/utils";

const path = `${process.env.CATALOG_BACKEND_BASE_URI}`;

export const getAllInformationModels = async (
  catalogId: string,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "getAllInformationModels");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "getAllInformationModels",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    next: { tags: ["information-models"] },
  };
  return await fetch(resource, options);
};

export const searchInformationModels = async (
  catalogId: string,
  searchRequest: InformationModelSearchRequest,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "searchInformationModels");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "searchInformationModels",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/search`;
  const options: RequestInit = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify(searchRequest),
    cache: "no-store",
  };
  return await fetch(resource, options);
};

export const getInformationModelById = async (
  catalogId: string,
  informationModelId: string,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "getInformationModelById");
  validateInformationModelID(informationModelId, "getInformationModelById");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "getInformationModelById",
  );
  const encodedInformationModelId = validateAndEncodeUrlSafe(
    informationModelId,
    "information model ID",
    "getInformationModelById",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/${encodedInformationModelId}`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    next: { tags: ["information-model"] },
  };
  return await fetch(resource, options);
};

export const postInformationModel = async (
  registration: InformationModelRegistration,
  catalogId: string,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "postInformationModel");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "postInformationModel",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify(registration),
  };
  return await fetch(resource, options);
};

export const deleteInformationModel = async (
  catalogId: string,
  informationModelId: string,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "deleteInformationModel");
  validateInformationModelID(informationModelId, "deleteInformationModel");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "deleteInformationModel",
  );
  const encodedInformationModelId = validateAndEncodeUrlSafe(
    informationModelId,
    "information model ID",
    "deleteInformationModel",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/${encodedInformationModelId}`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "DELETE",
  };
  return await fetch(resource, options);
};

export const updateInformationModel = async (
  catalogId: string,
  informationModelId: string,
  patchOperations: Operation[],
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "updateInformationModel");
  validateInformationModelID(informationModelId, "updateInformationModel");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "updateInformationModel",
  );
  const encodedInformationModelId = validateAndEncodeUrlSafe(
    informationModelId,
    "information model ID",
    "updateInformationModel",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/${encodedInformationModelId}`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "PATCH",
    body: JSON.stringify(patchOperations),
  };
  return await fetch(resource, options);
};

export const publishInformationModel = async (
  catalogId: string,
  informationModelId: string,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "publishInformationModel");
  validateInformationModelID(informationModelId, "publishInformationModel");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "publishInformationModel",
  );
  const encodedInformationModelId = validateAndEncodeUrlSafe(
    informationModelId,
    "information model ID",
    "publishInformationModel",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/${encodedInformationModelId}/publish`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  };
  return await fetch(resource, options);
};

export const unpublishInformationModel = async (
  catalogId: string,
  informationModelId: string,
  accessToken: string,
) => {
  validateOrganizationNumber(catalogId, "unpublishInformationModel");
  validateInformationModelID(informationModelId, "unpublishInformationModel");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "unpublishInformationModel",
  );
  const encodedInformationModelId = validateAndEncodeUrlSafe(
    informationModelId,
    "information model ID",
    "unpublishInformationModel",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/${encodedInformationModelId}/unpublish`;
  const options = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  };
  return await fetch(resource, options);
};

const historyQuery = (page: number, size: number) =>
  new URLSearchParams({ page: String(page), size: String(size) }).toString();

export const getInformationModelCatalogHistory = async (
  catalogId: string,
  accessToken: string,
  page = 0,
  size = 20,
) => {
  validateOrganizationNumber(catalogId, "getInformationModelCatalogHistory");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "getInformationModelCatalogHistory",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/history/information-models?${historyQuery(page, size)}`;
  const options: RequestInit = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  };
  return await fetch(resource, options);
};

export const getInformationModelHistory = async (
  catalogId: string,
  informationModelId: string,
  accessToken: string,
  page = 0,
  size = 10,
) => {
  validateOrganizationNumber(catalogId, "getInformationModelHistory");
  validateInformationModelID(informationModelId, "getInformationModelHistory");
  const encodedCatalogId = validateAndEncodeUrlSafe(
    catalogId,
    "catalog ID",
    "getInformationModelHistory",
  );
  const encodedInformationModelId = validateAndEncodeUrlSafe(
    informationModelId,
    "information model ID",
    "getInformationModelHistory",
  );

  const resource = `${path}/catalogs/${encodedCatalogId}/information-models/${encodedInformationModelId}/history?${historyQuery(page, size)}`;
  const options: RequestInit = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  };
  return await fetch(resource, options);
};
