"use client";

import { Cost } from "@catalog-frontend/types";
import {
  containsNonNumberRegex,
  localization,
  onlyNumbersRegex,
} from "@catalog-frontend/utils";
import { Fieldset } from "@digdir/designsystemet-react";
import { useFormikContext } from "formik";
import { useMemo, useState } from "react";
import {
  SearchSuggestionSelect,
  SuggestionSelectOption,
} from "../search-suggestion-select";
import { TitleWithHelpTextAndTag } from "../title-with-help-text-and-tag";
import { useDebounce } from "../use-debounce";
import {
  enhetName,
  enhetUri,
  useEnheterByUris,
  useSearchEnheter,
} from "./use-enheter";

export const IsDefinedByField = () => {
  const { values, setFieldValue } = useFormikContext<Cost>();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm);
  const { data: selectedEnheter } = useEnheterByUris(values.isDefinedBy);
  const { data: enheter, isLoading: searching } =
    useSearchEnheter(debouncedSearchTerm);

  const selected: SuggestionSelectOption[] = useMemo(
    () =>
      (values.isDefinedBy ?? []).map((uri) => ({
        value: uri,
        label: enhetName(uri, selectedEnheter),
      })),
    [values.isDefinedBy, selectedEnheter],
  );

  const options: SuggestionSelectOption[] = useMemo(() => {
    const searchOptions = (enheter ?? []).map((enhet) => ({
      value: enhetUri(enhet.organisasjonsnummer),
      label: enhet.navn ?? enhet.organisasjonsnummer,
      description: enhet.organisasjonsnummer,
    }));
    const selectedValues = new Set(selected.map((option) => option.value));
    return [
      ...selected,
      ...searchOptions.filter((option) => !selectedValues.has(option.value)),
    ];
  }, [enheter, selected]);

  const emptyMessage = searching
    ? `${localization.loading}...`
    : debouncedSearchTerm
      ? localization.search.noHits
      : `${localization.search.typeToSearch}...`;

  const handleSearch = (term: string) => {
    if (onlyNumbersRegex.test(term) || containsNonNumberRegex.test(term)) {
      setSearchTerm(term);
    }
  };

  return (
    <Fieldset data-size="sm">
      <Fieldset.Legend>
        <TitleWithHelpTextAndTag
          helpText={localization.cost.helptext.costIsDefinedBy}
        >
          {localization.cost.fieldLabel.costIsDefinedBy}
        </TitleWithHelpTextAndTag>
      </Fieldset.Legend>
      <SearchSuggestionSelect
        ariaLabel={localization.cost.fieldLabel.costIsDefinedBy}
        emptyMessage={emptyMessage}
        isFetching={searching}
        multiple
        onSearch={handleSearch}
        onSelectedChange={(selectedItems) =>
          setFieldValue(
            "isDefinedBy",
            selectedItems.map((item) => item.value),
          )
        }
        options={options}
        placeholder={`${localization.search.search}...`}
        selected={selected}
      />
    </Fieldset>
  );
};
