"use client";

import {
  InformationModel,
  InformationModelsPageSettings,
  ReferenceDataCode,
} from "@catalog-frontend/types";
import styles from "./information-models-page.module.css";

import {
  LinkButton,
  SearchField,
  SearchHit,
  SearchHitContainer,
  SearchHitsLayout,
  Select,
  Spinner,
  ProductStatusTagProps,
  Tag,
} from "@catalog-frontend/ui";
import SearchFilter from "../../../../components/search-filter";
import React, { useEffect, useMemo } from "react";
import { Alert, Chip } from "@digdir/designsystemet-react";
import {
  dateStringToDate,
  formatDate,
  getTranslateText,
  localization,
  setClientInformationModelsPageSettings,
} from "@catalog-frontend/utils";
import { PlusCircleIcon } from "@navikt/aksel-icons";
import {
  parseAsArrayOf,
  parseAsString,
  useQueryState,
  parseAsInteger,
} from "nuqs";
import { isEmpty } from "lodash";
import { useSearchInformationModels } from "@information-model-catalog/hooks/information-models";
import { toSearchRequest } from "@information-model-catalog/utils/information-model-search";
import { CatalogTabsLayout } from "@information-model-catalog/components/catalog-tabs-layout";

const itemPerPage = 5;
/** catalog-backend only pages through the first 10 000 hits. */
const maxPages = Math.ceil(10_000 / itemPerPage);

interface Props {
  catalogId: string;
  hasWritePermission: boolean;
  hasAdminPermission: boolean;
  pageSettings?: InformationModelsPageSettings;
  statuses: ReferenceDataCode[];
}

const InformationModelsPageClient = ({
  catalogId,
  hasWritePermission,
  pageSettings,
  statuses,
}: Props) => {
  const defaultSearchTerm = useMemo(() => pageSettings?.search ?? "", []);
  const defaultFilterPublicationState = useMemo(
    () => pageSettings?.filter?.pubState ?? [],
    [],
  );
  const defaultFilterStatus = useMemo(
    () => pageSettings?.filter?.status ?? [],
    [],
  );
  const defaultSortValue = useMemo(() => pageSettings?.sort ?? "", []);
  const defaultPage = useMemo(() => pageSettings?.page ?? 0, []);

  const [searchTerm, setSearchTerm] = useQueryState("informationModelSearch", {
    defaultValue: defaultSearchTerm,
  });
  const [filterPublicationState, setFilterPublicationState] = useQueryState(
    "informationModelFilter.pubState",
    parseAsArrayOf(parseAsString).withDefault(defaultFilterPublicationState),
  );
  const [filterStatus, setFilterStatus] = useQueryState(
    "informationModelFilter.status",
    parseAsArrayOf(parseAsString).withDefault(defaultFilterStatus),
  );
  const [sortValue, setSortValue] = useQueryState("informationModelSort", {
    defaultValue: defaultSortValue,
  });
  const [page, setPage] = useQueryState(
    "informationModelPage",
    parseAsInteger.withDefault(defaultPage),
  );
  const searchRequest = useMemo(
    () =>
      toSearchRequest(
        {
          searchTerm,
          filterStatus,
          filterPublicationState,
          sortValue,
          page,
        },
        itemPerPage,
      ),
    [searchTerm, filterStatus, filterPublicationState, sortValue, page],
  );
  const {
    data: searchPage,
    error,
    isPending,
    isFetching,
  } = useSearchInformationModels(catalogId, searchRequest);

  const findStatus = (statusUri?: string | null) =>
    statuses.find((s) => s.uri === statusUri);

  const removeFilter = (
    filterName: string,
    filterType: "pubState" | "status",
  ) => {
    if (filterType === "pubState") {
      setFilterPublicationState(
        filterPublicationState?.filter((name) => name !== filterName) ?? [],
      );
    } else {
      setFilterStatus(
        filterStatus?.filter((name) => name !== filterName) ?? [],
      );
    }
    setPage(0);
  };

  useEffect(() => {
    const settings = {
      search: searchTerm,
      sort: sortValue,
      page,
      filter: {
        pubState: filterPublicationState,
        status: filterStatus,
      },
    };
    setClientInformationModelsPageSettings(settings);
  }, [page, searchTerm, sortValue, filterPublicationState, filterStatus]);

  const hasActiveFilters =
    !isEmpty(filterPublicationState) || !isEmpty(filterStatus);

  const informationModels: InformationModel[] = searchPage?.hits ?? [];
  const totalPages = Math.min(searchPage?.page.totalPages ?? 0, maxPages);

  useEffect(() => {
    if (searchPage && page > 0 && page >= totalPages) {
      setPage(0);
    }
  }, [searchPage, page, totalPages, setPage]);

  const renderSearchHits = () => {
    if (isPending) {
      return <Spinner />;
    }
    if (error) {
      return (
        <Alert data-color="danger" data-size="sm">
          {error.status === 503
            ? localization.alert.searchUnavailable
            : localization.alert.searchFailed}
        </Alert>
      );
    }
    if (informationModels.length === 0) {
      return null;
    }
    return (
      <ul className={styles.searchHits} role="list">
        {informationModels.map((informationModel: InformationModel) => {
          const status = findStatus(informationModel.content.status);
          return (
            <li role="listitem" key={informationModel.id}>
              <SearchHit
                title={getTranslateText(informationModel.content.title)}
                description={getTranslateText(
                  informationModel.content.description,
                )}
                titleHref={`/catalogs/${catalogId}/information-models/${informationModel?.id}`}
                statusTag={
                  status?.code &&
                  status?.label && (
                    <Tag.ProductStatus
                      statusKey={
                        status.code as ProductStatusTagProps["statusKey"]
                      }
                      statusLabel={getTranslateText(status.label)}
                    />
                  )
                }
                content={
                  <div className={styles.set}>
                    {informationModel.lastModified && (
                      <>
                        <p>
                          {localization.lastChanged}{" "}
                          {formatDate(
                            dateStringToDate(informationModel.lastModified),
                          )}
                        </p>
                        <span>•</span>
                      </>
                    )}
                    {informationModel.published
                      ? localization.publicationState.publishedInFDK
                      : localization.publicationState.unpublished}
                  </div>
                }
              />
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <CatalogTabsLayout catalogId={catalogId} activeTab="informationModels">
      <SearchHitsLayout>
        <SearchHitsLayout.SearchRow>
          <div className={styles.searchRow}>
            <div className={styles.searchFieldWrapper}>
              <SearchField
                className={styles.searchField}
                placeholder={`${localization.search.search}...`}
                value={searchTerm}
                loading={isFetching}
                onSearch={(value) => {
                  setSearchTerm(value);
                  setPage(0);
                }}
              />
              <Select
                data-size="sm"
                aria-label={localization.search.sort}
                onChange={(e) => setSortValue(e.target.value)}
                value={sortValue}
              >
                <option value="">{`${localization.choose} ${localization.search.sort.toLowerCase()}...`}</option>
                <option value="relevance">
                  {localization.search.sortOptions.RELEVANCE}
                </option>
                <option value="titleAsc">
                  {localization.search.sortOptions.TITLE_AÅ}
                </option>
                <option value="titleDesc">
                  {localization.search.sortOptions.TITLE_ÅA}
                </option>
                <option value="lastChanged">
                  {localization.search.sortOptions.LAST_UPDATED_FIRST}
                </option>
              </Select>
            </div>
            <div className={styles.buttons}>
              {hasWritePermission && (
                <LinkButton
                  href={`/catalogs/${catalogId}/information-models/new`}
                >
                  <PlusCircleIcon />
                  {
                    localization.informationModelCatalog.button
                      .newInformationModel
                  }
                </LinkButton>
              )}
            </div>
          </div>
          {hasActiveFilters && (
            <div className={styles.chips}>
              {filterStatus?.map((filter) => (
                <Chip.Removable
                  key={`status-${filter}`}
                  aria-label={`Fjern filter for status ${filter}`}
                  onClick={() => removeFilter(filter, "status")}
                >
                  {getTranslateText(findStatus(filter)?.label)}
                </Chip.Removable>
              ))}
              {filterPublicationState?.map((filter) => (
                <Chip.Removable
                  key={`published-${filter}`}
                  aria-label={`Fjern filter for publisering ${filter}`}
                  onClick={() => removeFilter(filter, "pubState")}
                >
                  {filter === "published"
                    ? localization.publicationState.published
                    : localization.publicationState.unpublished}
                </Chip.Removable>
              ))}
            </div>
          )}
        </SearchHitsLayout.SearchRow>
        <SearchHitsLayout.LeftColumn>
          <SearchFilter statuses={statuses} />
        </SearchHitsLayout.LeftColumn>
        <SearchHitsLayout.MainColumn>
          <SearchHitContainer
            searchHits={renderSearchHits()}
            noSearchHits={
              !isPending && !error && informationModels.length === 0
            }
            paginationInfo={{
              currentPage: page ?? 0,
              totalPages: totalPages,
            }}
            onPageChange={(newPage) => {
              setPage(newPage - 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </SearchHitsLayout.MainColumn>
      </SearchHitsLayout>
    </CatalogTabsLayout>
  );
};

export default InformationModelsPageClient;
