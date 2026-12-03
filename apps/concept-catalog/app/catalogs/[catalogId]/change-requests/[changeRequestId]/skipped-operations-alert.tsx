import classNames from "classnames";
import { Alert, Heading, Paragraph } from "@digdir/designsystemet-react";
import { localization } from "@catalog-frontend/utils";
import styles from "./skipped-operations-alert.module.css";

type SkippedOperationsAlertProps = {
  editing?: boolean;
};

export const SkippedOperationsAlert = ({
  editing = false,
}: SkippedOperationsAlertProps) => {
  const text = localization.changeRequest.alert.skippedOperations;

  return (
    <div className={classNames("container", styles.alert)}>
      <Alert data-size="sm" data-color="warning">
        <Heading level={2} data-size="2xs">
          {text.heading}
        </Heading>
        <Paragraph data-size="sm">
          {editing ? text.editParagraph : text.paragraph}
        </Paragraph>
      </Alert>
    </div>
  );
};
