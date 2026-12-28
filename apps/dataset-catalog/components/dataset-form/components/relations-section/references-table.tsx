"use client";

import { Dataset, Reference, StorageData } from "@catalog-frontend/types";
import {
  DataStorage,
  getTranslateText,
  localization,
} from "@catalog-frontend/utils";
import { Table } from "@digdir/designsystemet-react";
import { useFormikContext } from "formik";
import relations from "../../utils/relations.json";
import {
  DeleteButton,
  TitleWithHelpTextAndTag,
  useSearchDatasetsByUri,
} from "@catalog-frontend/ui";
import { StoredReferenceDraft } from "../../utils/reference-draft";
import { compact, get } from "lodash";
import styles from "../../dataset-form.module.css";
import { EditReferenceModal } from "./edit-reference-modal";
import { NewReferenceModal } from "./new-reference-modal";

type Props = {
  searchEnv: string;
  autoSaveId?: string;
  autoSaveStorage?: DataStorage<StorageData>;
};

export const ReferenceTable = ({
  searchEnv,
  autoSaveId,
  autoSaveStorage,
}: Props) => {
  const { values, errors, setFieldValue } = useFormikContext<Dataset>();
  const references = values.references ?? [];

  const getUriList = () => {
    return (
      values.references
        ?.map((reference) => reference?.source)
        .filter((uri) => uri !== undefined) ?? []
    );
  };

  const { data: selectedValues } = useSearchDatasetsByUri(
    searchEnv,
    getUriList(),
  );

  const saveDraft = (draft: StoredReferenceDraft) => {
    if (autoSaveStorage && autoSaveId) {
      autoSaveStorage.setSecondary("reference", {
        id: autoSaveId,
        values: draft,
        lastChanged: new Date().toISOString(),
      });
    }
  };

  const discardDraft = () => autoSaveStorage?.deleteSecondary("reference");

  return (
    <div className={styles.fieldContainer}>
      <TitleWithHelpTextAndTag
        helpText={localization.datasetForm.helptext.references}
      >
        {localization.datasetForm.fieldLabel.references}
      </TitleWithHelpTextAndTag>
      {values?.references && compact(values?.references).length > 0 && (
        <div
          className={get(errors, "references") ? styles.errorBorder : undefined}
        >
          <Table data-size="sm" className={styles.table}>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>
                  {localization.datasetForm.fieldLabel.relationType}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {localization.datasetForm.fieldLabel.dataset}
                </Table.HeaderCell>
                <Table.HeaderCell aria-label="Actions" />
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {values?.references &&
                values?.references.map((ref: Reference, index) => (
                  <Table.Row key={`references-${index}`}>
                    <Table.Cell>
                      {relations.find((rel) => rel.uri === ref?.referenceType)
                        ?.label
                        ? getTranslateText(
                            relations.find(
                              (rel) => rel.uri === ref?.referenceType,
                            )?.label,
                          )
                        : ref?.referenceType}
                    </Table.Cell>
                    <Table.Cell>
                      {getTranslateText(
                        selectedValues?.find((item) => item.uri === ref?.source)
                          ?.title,
                      ) ?? ref?.source}
                    </Table.Cell>
                    <Table.Cell>
                      <div className={styles.set}>
                        <EditReferenceModal
                          searchEnv={searchEnv}
                          existingReferences={references}
                          index={index}
                          template={ref}
                          onSuccess={(reference) =>
                            setFieldValue(`references[${index}]`, reference)
                          }
                          onChange={(reference) =>
                            saveDraft({ reference, index })
                          }
                          onDiscard={discardDraft}
                          initialDatasets={selectedValues ?? []}
                        />
                        <DeleteButton
                          onClick={() => {
                            const newArray = [...(values.references ?? [])];
                            newArray.splice(index, 1);
                            setFieldValue("references", newArray);
                          }}
                        />
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
            </Table.Body>
          </Table>
        </div>
      )}
      <div>
        <NewReferenceModal
          searchEnv={searchEnv}
          existingReferences={references}
          initialDatasets={selectedValues ?? []}
          onSuccess={(newReferences) =>
            setFieldValue("references", [...references, ...newReferences])
          }
          onChange={(newReferences) =>
            saveDraft({ references: newReferences, index: references.length })
          }
          onDiscard={discardDraft}
        />
      </div>
    </div>
  );
};
