import { HTMLAttributes } from "react";
import cn from "classnames";
import Link from "next/link";
import { Heading } from "@digdir/designsystemet-react";
import {
  convertTimestampToDateAndTime,
  localization,
} from "@catalog-frontend/utils";
import styles from "./activity-log-list.module.css";

export type ActivityLogItem = {
  id: string;
  title: string;
  href: string;
  datetime: string;
  personName?: string | null;
};

export type ActivityLogListProps = {
  items: ActivityLogItem[];
} & HTMLAttributes<HTMLElement>;

export const ActivityLogList = ({
  items,
  className,
  ...rest
}: ActivityLogListProps) => {
  if (items.length === 0) {
    return (
      <p className={cn(styles.noHits, className)} {...rest}>
        {localization.search.noHits}
      </p>
    );
  }

  return (
    <ul className={cn(styles.list, className)} {...rest}>
      {items.map((item) => (
        <li key={item.id} className={styles.listItem}>
          <div className={styles.listContent}>
            <Heading level={3} data-size="xs">
              <Link href={item.href} className={styles.heading}>
                {item.title}
              </Link>
            </Heading>
            <p className={styles.text}>
              {localization.formatString(
                localization.activityLog.updatedByAt,
                convertTimestampToDateAndTime(item.datetime),
                item.personName ?? localization.unknown,
              )}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
};
