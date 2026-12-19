"use client";

import { HTMLAttributes } from "react";
import cn from "classnames";
import { useRouter } from "next/navigation";
import { Pagination } from "../pagination";
import styles from "./activity-log-pagination.module.css";

export type ActivityLogPaginationProps = {
  basePath: string;
  totalPages: number;
  currentPage: number;
  searchParams?: Record<string, string>;
} & HTMLAttributes<HTMLDivElement>;

export const ActivityLogPagination = ({
  basePath,
  totalPages,
  currentPage,
  searchParams,
  className,
  ...rest
}: ActivityLogPaginationProps) => {
  const router = useRouter();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page - 1));
    router.push(`${basePath}?${params.toString()}`);
  };

  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className={cn(styles.pagination, className)} {...rest}>
      <Pagination
        totalPages={totalPages}
        currentPage={currentPage + 1}
        onChange={handlePageChange}
      />
    </div>
  );
};
