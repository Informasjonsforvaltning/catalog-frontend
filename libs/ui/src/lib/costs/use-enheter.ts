import {
  getEnheterByOrgNmbs,
  searchEnheter,
} from "@catalog-frontend/data-access";
import { Enhet } from "@catalog-frontend/types";
import { localization } from "@catalog-frontend/utils";
import { useQuery } from "@tanstack/react-query";

export const ENHET_URI_PREFIX =
  "https://data.brreg.no/enhetsregisteret/api/enheter/";

const ORG_NUMBER_REGEX = /^\d{9}$/;

type EnheterResponse = {
  _embedded?: { enheter?: Enhet[] };
};

export const enhetUri = (orgNmb: string) => `${ENHET_URI_PREFIX}${orgNmb}`;

export const orgNmbFromEnhetUri = (uri: string): string | undefined => {
  if (!uri.startsWith(ENHET_URI_PREFIX)) return undefined;
  const orgNmb = uri.slice(ENHET_URI_PREFIX.length);
  return ORG_NUMBER_REGEX.test(orgNmb) ? orgNmb : undefined;
};

const readEnheter = async (res: Response): Promise<Enhet[]> => {
  if (!res.ok) throw new Error(localization.cost.errors.isDefinedBy);
  const data: EnheterResponse = await res.json();
  return data._embedded?.enheter ?? [];
};

export const useSearchEnheter = (searchQuery: string) =>
  useQuery<Enhet[]>({
    queryKey: ["searchEnheter", searchQuery],
    queryFn: async () => readEnheter(await searchEnheter(searchQuery)),
    enabled: !!searchQuery,
  });

export const useEnheterByUris = (uris?: string[]) => {
  const orgNmbs = (uris ?? [])
    .map(orgNmbFromEnhetUri)
    .filter((orgNmb): orgNmb is string => orgNmb !== undefined);

  return useQuery<Enhet[]>({
    queryKey: ["searchEnheterByOrgNmbs", orgNmbs],
    queryFn: async () => readEnheter(await getEnheterByOrgNmbs(orgNmbs)),
    enabled: orgNmbs.length > 0,
    staleTime: 1000 * 60 * 5,
  });
};

export const enhetName = (uri: string, enheter?: Enhet[]) => {
  const orgNmb = orgNmbFromEnhetUri(uri);
  return (
    enheter?.find((enhet) => enhet.organisasjonsnummer === orgNmb)?.navn ??
    orgNmb ??
    uri
  );
};
