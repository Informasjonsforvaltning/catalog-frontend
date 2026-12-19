import { ActivityLogPagination as SharedActivityLogPagination } from "@catalog-frontend/ui";

type Props = {
  catalogId: string;
  totalPages: number;
  currentPage: number;
  view?: string;
};

export const ActivityLogPagination = ({
  catalogId,
  totalPages,
  currentPage,
  view,
}: Props) => (
  <SharedActivityLogPagination
    basePath={`/catalogs/${catalogId}/activity-log`}
    totalPages={totalPages}
    currentPage={currentPage}
    searchParams={view ? { view } : undefined}
  />
);
