"use client";

import { localization } from "@catalog-frontend/utils";
import { List } from "@digdir/designsystemet-react";
import { enhetName, useEnheterByUris } from "./use-enheter";

type Props = {
  isDefinedBy?: string[];
};

export const IsDefinedByItems = ({ isDefinedBy }: Props) => {
  const { data: enheter } = useEnheterByUris(isDefinedBy);

  return (
    <>
      {isDefinedBy?.map((uri) => (
        <List.Item key={uri}>
          {`${localization.cost.fieldLabel.costIsDefinedBy}: ${enhetName(uri, enheter)}`}
        </List.Item>
      ))}
    </>
  );
};
