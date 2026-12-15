import {
  Dataset,
  DatasetToBeCreated,
  Distribution,
  ApplicationProfile,
} from "@catalog-frontend/types";
import { isEmpty } from "lodash";

const toStringArray = (
  value: string[] | string | null | undefined,
): string[] => (Array.isArray(value) ? value : value ? [value] : []);

export const datasetTemplate = (dataset: Dataset): Dataset => {
  return {
    id: dataset?.id ?? "",
    catalogId: dataset?.catalogId ?? "",
    approved: dataset?.approved ?? false,
    published: dataset?.published ?? false,
    lastModified: dataset?.lastModified,
    uri: dataset?.uri,
    originalUri: dataset?.originalUri,
    applicationProfile: isEmpty(dataset?.applicationProfile)
      ? undefined
      : dataset.applicationProfile,
    title: dataset.title ?? "",
    description: !isEmpty(dataset?.description) ? dataset.description : {},
    accessRight: dataset?.accessRight,
    applicableLegislation: dataset?.applicableLegislation ?? [],
    legalBasisForAccess: dataset?.legalBasisForAccess ?? [],
    legalBasisForProcessing: dataset?.legalBasisForProcessing ?? [],
    legalBasisForRestriction: dataset?.legalBasisForRestriction ?? [],
    landingPage:
      dataset.landingPage &&
      dataset?.landingPage?.length > 0 &&
      dataset.landingPage.every((page) => page !== undefined)
        ? dataset.landingPage
        : [],
    page:
      dataset.page &&
      dataset.page.length > 0 &&
      dataset.page.every((page) => page !== undefined)
        ? dataset.page
        : [],
    euDataTheme: dataset.euDataTheme ?? [],
    losTheme: dataset.losTheme ?? [],
    mobilityTheme: dataset.mobilityTheme ?? [],
    type: toStringArray(dataset?.type),
    keywords: dataset.keywords,
    concepts: dataset.concepts,
    wasGeneratedBy: dataset?.wasGeneratedBy ?? [],
    isAuthoritative: dataset?.isAuthoritative,
    frequency: dataset?.frequency,
    modified: dataset?.modified,
    currentness: { hasBody: dataset.currentness?.hasBody },
    conformsTo: dataset?.conformsTo,
    relevance: { hasBody: dataset?.relevance?.hasBody },
    completeness: { hasBody: dataset.completeness?.hasBody },
    accuracy: { hasBody: dataset?.accuracy?.hasBody },
    availability: { hasBody: dataset.availability?.hasBody },
    qualityAnnotations: !isEmpty(dataset?.qualityAnnotations)
      ? dataset.qualityAnnotations
      : undefined,
    spatial: dataset.spatial,
    temporal: dataset.temporal ?? [],
    issued: dataset.issued ?? "",
    language: dataset.language,
    informationModelsFromFDK: dataset.informationModelsFromFDK ?? [],
    informationModelsFromOtherSources:
      dataset?.informationModelsFromOtherSources,
    qualifiedAttributions: dataset?.qualifiedAttributions,
    sample: dataset?.sample,
    references: dataset?.references,
    relatedResources: dataset?.relatedResources,
    distribution: dataset?.distribution ?? [],
    contactPoints: dataset.contactPoints ?? [],
    costs: dataset?.costs ?? [],
  };
};

export const datasetToBeCreatedTemplate = (
  applicationProfile?: ApplicationProfile,
): DatasetToBeCreated => {
  return {
    applicationProfile: applicationProfile,
    title: {},
    description: {},
    approved: false,
    landingPage: [],
    page: [],
    accessRight: undefined,
    applicableLegislation: [],
    euDataTheme: [],
    losTheme: [],
    mobilityTheme: [],
    type: [],
    keywords: {},
    concepts: [],
    wasGeneratedBy: [],
    isAuthoritative: undefined,
    frequency: undefined,
    modified: undefined,
    currentness: undefined,
    conformsTo: undefined,
    relevance: undefined,
    completeness: undefined,
    accuracy: undefined,
    availability: undefined,
    qualityAnnotations: undefined,
    spatial: [],
    temporal: [],
    issued: "",
    language: [],
    informationModelsFromFDK: [],
    informationModelsFromOtherSources: undefined,
    qualifiedAttributions: undefined,
    sample: undefined,
    references: undefined,
    relatedResources: undefined,
    distribution: undefined,
    contactPoints: [],
    costs: [],
  };
};

export const distributionTemplate = (dist: Distribution | undefined) => {
  const result = dist
    ? {
        ...dist,
        title: dist?.title ?? {},
        downloadURL:
          dist?.downloadURL && dist?.downloadURL[0] ? dist?.downloadURL : [],
        conformsTo: !isEmpty(dist.conformsTo) ? dist.conformsTo : [],
        mediaType: (() => {
          const mediaTypes = (dist.mediaType ?? []).filter(
            (value) => !isEmpty(value),
          );
          return mediaTypes.length > 0 ? mediaTypes : undefined;
        })(),
      }
    : {
        title: {},
        description: {},
        downloadURL: [],
        accessURL: [""],
        format: [],
        license: "",
        status: "",
        conformsTo: [],
        page: [],
        accessServices: [],
        mobilityDataStandard: {},
        rights: [],
      };

  if (result.accessURL?.length === 0) {
    result.accessURL = [""];
  }

  return result as Distribution;
};
