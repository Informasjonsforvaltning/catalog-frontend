import { Version } from "./concept";
import { LocalizedStrings } from "./localization";

export interface InformationModelContactPoint {
  name?: LocalizedStrings;
  email?: string;
  telephone?: string;
  url?: string;
}

export type ResourceRelation = {
  type?: string;
  source?: string;
};

export type ModelDocument = {
  title?: LocalizedStrings;
  language?: string | null;
  format?: string | null;
  seeAlso?: string | null;
};

export interface InformationModelContent {
  title: LocalizedStrings;
  description?: LocalizedStrings | null;
  contactPoints?: InformationModelContactPoint[] | null;
  status?: string | null;
  homepage?: string | null;
  creator?: string | null;
  subjects?: string[] | null;
  relations?: ResourceRelation[] | null;
  hasFormat?: ModelDocument[] | null;
  issued?: string | null;
  modified?: string | null;
}

/** A version of a resource, including its id, number and lifecycle state. */
export interface ResourceVersionInfo {
  id: string;
  resourceId: string;
  number: string;
  published: boolean;
  publishedDate?: string | null;
  archived: boolean;
  latestPublished: boolean;
  created: string;
  lastModified?: string | null;
}

/** An information model as the backend returns it. */
export interface InformationModel {
  id: string;
  catalogId: string;
  uri?: string | null;
  created: string;
  /** Last change to the resource or any of its versions. */
  lastModified?: string | null;
  published: boolean;
  /** Instant of the first publish of any version. */
  publishedDate?: string | null;
  latestPublishedVersionId?: string | null;
  version: ResourceVersionInfo;
  content: InformationModelContent;
}

export interface InformationModelRegistration {
  version?: { number: string } | null;
  content: InformationModelContent;
}

export interface InformationModelFormValues extends InformationModelContent {
  version?: Version | null;
}

export type InformationModelsPageSettings = {
  search: string | null;
  sort: string | null;
  page: number | null;
  filter: {
    status: string[] | null;
    pubState: string[] | null;
  };
};

export type InformationModelSearchSortField =
  | "RELEVANCE"
  | "TITLE"
  | "LAST_MODIFIED"
  | "CREATED";

export type InformationModelSearchSortDirection = "ASC" | "DESC";

export interface InformationModelSearchSort {
  field: InformationModelSearchSortField;
  direction?: InformationModelSearchSortDirection;
}

export interface InformationModelSearchFilters {
  published?: boolean;
  status?: string[];
}

export interface InformationModelSearchRequest {
  query?: string;
  filters?: InformationModelSearchFilters;
  sort?: InformationModelSearchSort;
  page?: number;
  size?: number;
}

export interface InformationModelSearchPageMeta {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface InformationModelSearchPage {
  hits: InformationModel[];
  page: InformationModelSearchPageMeta;
}
