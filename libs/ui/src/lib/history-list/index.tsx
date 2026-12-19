"use client";

import { HTMLAttributes } from "react";
import { Details } from "@digdir/designsystemet-react";
import { formatISO, localization } from "@catalog-frontend/utils";
import { Spinner } from "../spinner";
import { Pagination } from "../pagination";
import styles from "./history-list.module.css";

export type HistoryListOperation = {
  op: string;
  path: string;
  value?: unknown;
};

export type HistoryListEntry = {
  id: string;
  personName?: string | null;
  datetime: string;
  operations: HistoryListOperation[];
};

export type HistoryListProps = {
  entries: HistoryListEntry[];
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
} & HTMLAttributes<HTMLDivElement>;

export const HistoryList = ({
  entries,
  totalPages,
  currentPage,
  onPageChange,
  isLoading = false,
  className,
  ...rest
}: HistoryListProps) => {
  if (isLoading) {
    return <Spinner size="md" />;
  }

  if (entries.length === 0) {
    return <span>{localization.history.noChanges}</span>;
  }

  return (
    <div className={className} {...rest}>
      {entries.map((entry) => (
        <Details key={`history-${entry.id}`}>
          <Details.Summary className={styles.header}>
            <span>{entry.personName ?? localization.unknown}</span>
            <span>{formatISO(entry.datetime)}</span>
          </Details.Summary>
          <Details.Content>
            {entry.operations.map((operation, i) => (
              <div key={`operation-${i}`} className={styles.operation}>
                <div>
                  {operation.op} - {operation.path}
                </div>
                <div>{JSON.stringify(operation.value)}</div>
              </div>
            ))}
          </Details.Content>
        </Details>
      ))}
      <Pagination
        className={styles.pagination}
        onChange={onPageChange}
        totalPages={totalPages}
        currentPage={currentPage}
      />
    </div>
  );
};
