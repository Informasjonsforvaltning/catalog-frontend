"use client";

import { Reference, Search } from "@catalog-frontend/types";
import {
  SearchSuggestionSelect,
  SingleSuggestionSelect,
  SuggestionSelectOption,
} from "@catalog-frontend/ui";
import { getTranslateText, localization } from "@catalog-frontend/utils";
import { Fieldset, Tag } from "@digdir/designsystemet-react";
import { FormikErrors } from "formik";
import { useMemo, useState } from "react";
import relations from "../../utils/relations.json";
import styles from "../../dataset-form.module.css";

export type DatasetOption = {
  uri: string;
  title?: Search.Suggestion["title"] | Search.SearchObject["title"] | null;
  organization?:
    | Search.Suggestion["organization"]
    | Search.SearchObject["organization"]
    | null;
};

const relationTypeOptions: SuggestionSelectOption[] = relations.map(
  (relation) => ({
    value: relation.uri,
    label: getTranslateText(relation.label),
    description: `${relation.uriAsPrefix} (${relation.uri})`,
  }),
);

export const getDatasetLabel = (option: DatasetOption) =>
  getTranslateText(option.title) || option.uri;

type RelationTypeFieldProps = {
  error?: string;
  onChange: (value: string) => void;
  value?: string;
};

export const RelationTypeField = ({
  error,
  onChange,
  value,
}: RelationTypeFieldProps) => {
  const referenceTypeValue =
    value && relations.some((r) => r.uri === value) ? value : undefined;

  return (
    <SingleSuggestionSelect
      emptyMessage={localization.search.noHits}
      error={error}
      fieldsetLegend={localization.datasetForm.fieldLabel.relationType}
      onValueChange={(nextValue) => onChange(nextValue ?? "")}
      options={relationTypeOptions}
      placeholder={`${localization.datasetForm.fieldLabel.choseRelation}...`}
      value={referenceTypeValue}
    />
  );
};

const getDatasetEmptyMessage = (searching: boolean, searchQuery: string) =>
  searching
    ? `${localization.loading}...`
    : searchQuery.trim()
      ? localization.search.noHits
      : `${localization.search.typeToSearch}...`;

const renderDatasetOption = (
  datasetOptionsList: DatasetOption[],
  option: SuggestionSelectOption,
  isAlreadyRelated: (uri: string) => boolean,
) => {
  const dataset = datasetOptionsList.find((item) => item.uri === option.value);

  return (
    <div className={styles.comboboxOptionTwoColumns}>
      <div>
        {dataset?.title ? getTranslateText(dataset.title) : option.label}
        {isAlreadyRelated(option.value) && (
          <Tag data-size="sm" data-color="neutral">
            {localization.datasetForm.alreadyRelated}
          </Tag>
        )}
      </div>
      <div>{getTranslateText(dataset?.organization?.prefLabel) ?? ""}</div>
    </div>
  );
};

const uniqueByUri = (datasets: DatasetOption[]) =>
  Array.from(
    new Map(
      datasets
        .filter((item) => Boolean(item.uri))
        .map((item) => [item.uri, item] as const),
    ).values(),
  );

type MultipleDatasetsFieldProps = {
  error?: string;
  isAlreadyRelated: (uri: string) => boolean;
  onChange: (sources: string[]) => void;
  searchHits?: Search.Suggestion[];
  searchQuery: string;
  searching: boolean;
  setSearchQuery: (value: string) => void;
  value: string[];
};

export const MultipleDatasetsField = ({
  error,
  isAlreadyRelated,
  onChange,
  searchHits,
  searchQuery,
  searching,
  setSearchQuery,
  value,
}: MultipleDatasetsFieldProps) => {
  const [knownDatasets, setKnownDatasets] = useState<
    Record<string, DatasetOption>
  >({});

  const selectedDatasets: DatasetOption[] = useMemo(
    () => value.map((uri) => knownDatasets[uri] ?? { uri }),
    [knownDatasets, value],
  );

  const datasetOptionsList: DatasetOption[] = useMemo(
    () =>
      uniqueByUri([
        ...selectedDatasets,
        ...(searchQuery.trim() ? (searchHits ?? []) : []),
      ]),
    [searchHits, searchQuery, selectedDatasets],
  );

  const toOption = (dataset: DatasetOption): SuggestionSelectOption => ({
    value: dataset.uri,
    label: getDatasetLabel(dataset),
  });

  const handleSelectedChange = (selected: SuggestionSelectOption[]) => {
    const uris = selected.map((option) => option.value);

    setKnownDatasets((previous) => {
      const next = { ...previous };
      for (const uri of uris) {
        const hit = searchHits?.find((dataset) => dataset.uri === uri);
        if (hit) {
          next[uri] = hit;
        }
      }
      return next;
    });
    onChange(uris);
  };

  return (
    <Fieldset data-size="sm">
      <Fieldset.Legend>
        {localization.datasetForm.fieldLabel.dataset}
      </Fieldset.Legend>
      <Fieldset.Description>
        {localization.datasetForm.helptext.referenceDatasets}
      </Fieldset.Description>
      <SearchSuggestionSelect
        emptyMessage={getDatasetEmptyMessage(searching, searchQuery)}
        error={error}
        isFetching={searching}
        multiple
        onSearch={setSearchQuery}
        onSelectedChange={handleSelectedChange}
        options={datasetOptionsList.map(toOption)}
        placeholder={`${localization.search.search}...`}
        renderOption={(option) =>
          renderDatasetOption(datasetOptionsList, option, isAlreadyRelated)
        }
        selected={selectedDatasets.map(toOption)}
      />
    </Fieldset>
  );
};

type SingleDatasetFieldProps = {
  errors: FormikErrors<Reference>;
  initialDatasets: Search.SearchObject[];
  isAlreadyRelated: (uri: string) => boolean;
  searchHits?: Search.Suggestion[];
  searchQuery: string;
  searching: boolean;
  setFieldValue: (
    field: keyof Reference,
    value: Reference[keyof Reference],
  ) => void;
  setSearchQuery: (value: string) => void;
  values: Reference;
};

export const SingleDatasetField = ({
  errors,
  initialDatasets,
  isAlreadyRelated,
  searchHits,
  searchQuery,
  searching,
  setFieldValue,
  setSearchQuery,
  values,
}: SingleDatasetFieldProps) => {
  const datasetOptionsList: DatasetOption[] = useMemo(() => {
    const resolveDataset = (uri: string): DatasetOption =>
      initialDatasets.find((dataset) => dataset.uri === uri) ||
      searchHits?.find((dataset) => dataset.uri === uri) || {
        uri,
      };

    const selectedItem = values.source ? resolveDataset(values.source) : null;
    const searchResults = searchQuery.trim() ? (searchHits ?? []) : [];

    return uniqueByUri([
      ...(selectedItem ? [selectedItem] : []),
      ...searchResults,
    ]);
  }, [initialDatasets, searchHits, searchQuery, values.source]);

  const datasetSuggestionOptions: SuggestionSelectOption[] = useMemo(
    () =>
      datasetOptionsList.map((option) => ({
        value: option.uri,
        label: getDatasetLabel(option),
      })),
    [datasetOptionsList],
  );

  return (
    <Fieldset data-size="sm">
      <Fieldset.Legend>
        {localization.datasetForm.fieldLabel.dataset}
      </Fieldset.Legend>
      <SearchSuggestionSelect
        emptyMessage={getDatasetEmptyMessage(searching, searchQuery)}
        error={errors?.source}
        isFetching={searching}
        onSearch={setSearchQuery}
        onValueChange={(value) => {
          setFieldValue("source", value ?? "");
          if (!value) {
            setSearchQuery("");
          }
        }}
        options={datasetSuggestionOptions}
        placeholder={`${localization.search.search}...`}
        renderOption={(option) =>
          renderDatasetOption(datasetOptionsList, option, isAlreadyRelated)
        }
        value={values.source || undefined}
      />
    </Fieldset>
  );
};
