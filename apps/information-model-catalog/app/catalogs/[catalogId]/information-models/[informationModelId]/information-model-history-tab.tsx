"use client";

import { useState } from "react";
import { Alert } from "@digdir/designsystemet-react";
import { HistoryList } from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";
import { useGetInformationModelHistory } from "@information-model-catalog/hooks/information-models";

type Props = {
  catalogId: string;
  informationModelId: string;
};

export const InformationModelHistoryTab = ({
  catalogId,
  informationModelId,
}: Props) => {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, error, isPending } = useGetInformationModelHistory({
    catalogId,
    informationModelId,
    page: currentPage,
  });

  if (error) {
    return (
      <Alert data-color="warning" data-size="sm">
        {localization.history.fetchFailed}
      </Alert>
    );
  }

  return (
    <HistoryList
      isLoading={isPending}
      entries={(data?.hits ?? []).map((entry) => ({
        id: entry.id,
        personName: entry.person.name ?? entry.person.email,
        datetime: entry.datetime,
        operations: entry.operations,
      }))}
      totalPages={data?.page.totalPages ?? 0}
      currentPage={currentPage}
      onPageChange={setCurrentPage}
      data-testid="information-model-history"
    />
  );
};
