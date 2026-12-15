import { UriWithLabel } from "./dataset";
import { LocalizedStrings } from "./localization";

export interface ReferenceDataCode {
  uri: string;
  code?: string;
  label?: Record<string, string>;
  type?: string;
  subType?: string;
}

export interface Licence extends ReferenceDataCode {
  deprecated?: boolean;
}

export interface ConceptStatuses {
  conceptStatuses: ReferenceDataCode[];
}

export interface LosTheme {
  children?: null;
  parents?: string[];
  isTheme?: boolean;
  losPaths: string[];
  name?: LocalizedStrings;
  definition?: null;
  uri: string;
  synonyms?: string[];
  relatedTerms?: null;
  theme?: boolean;
  internalId: null;
}

export interface DataTheme {
  uri: string;
  code?: string;
  label: LocalizedStrings;
  startUse?: string;
  conceptSchema?: UriWithLabel;
}

export interface MobilityTheme {
  uri: string;
  code?: string;
  label?: LocalizedStrings;
}

export interface QualityDimension {
  uri: string;
  code?: string;
  label?: LocalizedStrings;
  hasParts?: string[];
  isPartOf?: string | null;
}

export interface ReferenceData {
  losThemes: LosTheme[];
  dataThemes: DataTheme[];
  mobilityThemes: MobilityTheme[];
  provenanceActivityTypes: ReferenceDataCode[];
  datasetTypes: ReferenceDataCode[];
  frequencies: ReferenceDataCode[];
  openLicenses: ReferenceDataCode[];
  mobilityRights: ReferenceDataCode[];
  mobilityDataStandards: ReferenceDataCode[];
  distributionStatuses: ReferenceDataCode[];
  legalResourceTypes: ReferenceDataCode[];
  currencies: ReferenceDataCode[];
  qualityDimensions: QualityDimension[];
}

export interface DataServiceReferenceData {
  openLicenses: ReferenceDataCode[];
  distributionStatuses: ReferenceDataCode[];
  plannedAvailabilities: ReferenceDataCode[];
  accessRights: ReferenceDataCode[];
  currencies: ReferenceDataCode[];
}
