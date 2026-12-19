"use client";

import { HTMLAttributes, ReactNode } from "react";
import cn from "classnames";
import { useRouter } from "next/navigation";
import { Tabs } from "@digdir/designsystemet-react";
import styles from "./catalog-tabs-layout.module.css";

export type CatalogTabItem<Key extends string = string> = {
  key: Key;
  label: ReactNode;
  path: string;
};

export type CatalogTabsLayoutProps<Key extends string = string> = {
  catalogId: string;
  tabs: CatalogTabItem<Key>[];
  activeTab: Key;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export const CatalogTabsLayout = <Key extends string = string>({
  catalogId,
  tabs,
  activeTab,
  children,
  className,
  ...rest
}: CatalogTabsLayoutProps<Key>) => {
  const router = useRouter();

  const navigateTo = (path: string) => () =>
    router.push(`/catalogs/${catalogId}/${path}`);

  return (
    <div className={cn("container", className)} {...rest}>
      <Tabs className={styles.tabs} defaultValue={activeTab} data-size="md">
        <Tabs.List className={styles.tabsList}>
          {tabs.map((tab) => (
            <Tabs.Tab
              key={tab.key}
              value={tab.key}
              onClick={tab.key === activeTab ? undefined : navigateTo(tab.path)}
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <Tabs.Panel value={activeTab} className={styles.tabsContent}>
          {children}
        </Tabs.Panel>
      </Tabs>
    </div>
  );
};
