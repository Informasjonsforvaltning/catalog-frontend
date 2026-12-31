import { Cost } from "@catalog-frontend/types";
import { Card, Link, List, Paragraph } from "@digdir/designsystemet-react";
import { getTranslateText } from "@catalog-frontend/utils";
import { IsDefinedByItems } from "./is-defined-by-items";
import styles from "./costs.module.scss";

type Props = {
  costs: Cost[] | undefined;
  language?: string;
};

export const CostList = ({ costs, language }: Props) => {
  if (!costs?.length) return null;

  return (
    <>
      {costs.map((cost, i) => (
        <Card key={`costs-card-${i}`} data-color="neutral">
          <Card.Block>
            <List.Unordered className={styles.list}>
              {cost?.value !== undefined && cost?.value !== null && (
                <List.Item>
                  {cost.value} {cost.currency?.split("/")?.reverse()[0] ?? ""}
                </List.Item>
              )}

              {cost?.documentation?.map((doc, docIndex) => (
                <List.Item key={`costs-${i}-doc-${docIndex}`}>
                  <Link href={doc} target="_blank">
                    {doc}
                  </Link>
                </List.Item>
              ))}
              <IsDefinedByItems isDefinedBy={cost?.isDefinedBy} />
            </List.Unordered>
            <Paragraph>
              {getTranslateText(cost?.description, language)}
            </Paragraph>
          </Card.Block>
        </Card>
      ))}
    </>
  );
};
