"use client";

import { Service } from "@catalog-frontend/types";
import { Select } from "@catalog-frontend/ui";
import {
  getTranslateText,
  localization,
  sortAscending,
  sortDateStringsAscending,
  sortDateStringsDescending,
  sortDescending,
} from "@catalog-frontend/utils";

export type ServiceSortType =
  | ""
  | "lastModifiedDesc"
  | "lastModifiedAsc"
  | "titleAsc"
  | "titleDesc";

const sortTypes: ServiceSortType[] = [
  "lastModifiedDesc",
  "lastModifiedAsc",
  "titleAsc",
  "titleDesc",
];

const compareLastModified = (
  a: Service,
  b: Service,
  compare: (a: string, b: string) => number,
) => {
  if (!a.lastModified || !b.lastModified) {
    return Number(!a.lastModified) - Number(!b.lastModified);
  }
  return compare(a.lastModified, b.lastModified);
};

export const sortServices = (services: Service[], sort: ServiceSortType) => {
  switch (sort) {
    case "lastModifiedDesc":
      return [...services].sort((a, b) =>
        compareLastModified(a, b, sortDateStringsDescending),
      );
    case "lastModifiedAsc":
      return [...services].sort((a, b) =>
        compareLastModified(a, b, sortDateStringsAscending),
      );
    case "titleAsc":
      return [...services].sort((a, b) =>
        sortAscending(getTranslateText(a.title), getTranslateText(b.title)),
      );
    case "titleDesc":
      return [...services].sort((a, b) =>
        sortDescending(getTranslateText(a.title), getTranslateText(b.title)),
      );
    default:
      return services;
  }
};

type Props = {
  value: ServiceSortType;
  onChange: (value: ServiceSortType) => void;
};

export const ServiceSortSelect = ({ value, onChange }: Props) => (
  <Select
    data-size="sm"
    aria-label={localization.search.sort}
    value={value}
    onChange={(e) =>
      onChange(sortTypes.find((type) => type === e.target.value) ?? "")
    }
  >
    <option value="">{`${localization.choose} ${localization.search.sort.toLowerCase()}...`}</option>
    <option value="lastModifiedDesc">
      {localization.search.sortOptions.LAST_UPDATED_FIRST}
    </option>
    <option value="lastModifiedAsc">
      {localization.search.sortOptions.LAST_UPDATED_LAST}
    </option>
    <option value="titleAsc">{localization.search.sortOptions.TITLE_AÅ}</option>
    <option value="titleDesc">
      {localization.search.sortOptions.TITLE_ÅA}
    </option>
  </Select>
);
