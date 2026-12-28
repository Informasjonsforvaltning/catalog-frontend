"use client";

import { Reference, Search } from "@catalog-frontend/types";
import { AddButton } from "@catalog-frontend/ui";
import { localization, trimObjectWhitespace } from "@catalog-frontend/utils";
import { Formik } from "formik";
import { RefObject, useMemo, useRef, useState } from "react";
import { isSameReference } from "../../utils/reference-draft";
import { referenceBatchSchema } from "../../utils/validation-schema";
import { MultipleDatasetsField, RelationTypeField } from "./reference-fields";
import {
  DuplicateCheck,
  FormChangeListener,
  ReferenceDialog,
  ReferenceDialogBody,
  useDatasetLabelLookup,
  useDatasetSearch,
} from "./reference-modal-shared";

type ReferenceBatch = {
  referenceType: string;
  sources: string[];
};

type NewReferenceModalProps = {
  searchEnv: string;
  existingReferences: Reference[];
  initialDatasets: Search.SearchObject[];
  onSuccess: (values: Reference[]) => void;
  onChange: (values: Reference[]) => void;
  onDiscard: () => void;
};

type NewReferenceFormProps = NewReferenceModalProps & {
  dialogRef: RefObject<HTMLDialogElement | null>;
};

const EMPTY_REFERENCE_BATCH: ReferenceBatch = {
  referenceType: "",
  sources: [],
};

const toReferences = ({ referenceType, sources }: ReferenceBatch) =>
  sources.length > 0
    ? sources.map((source) => ({ referenceType, source }))
    : [{ referenceType, source: "" }];

export const NewReferenceModal = (props: NewReferenceModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <ReferenceDialog
      trigger={
        <AddButton>{`${localization.add} ${localization.relation.toLowerCase()}`}</AddButton>
      }
      dialogRef={dialogRef}
      onClose={props.onDiscard}
    >
      <NewReferenceForm {...props} dialogRef={dialogRef} />
    </ReferenceDialog>
  );
};

const NewReferenceForm = ({
  dialogRef,
  searchEnv,
  existingReferences,
  initialDatasets,
  onSuccess,
  onChange,
  onDiscard,
}: NewReferenceFormProps) => {
  const [submitted, setSubmitted] = useState(false);
  const { searchQuery, setSearchQuery, searchHits, searching } =
    useDatasetSearch(searchEnv);
  const labelForUri = useDatasetLabelLookup(initialDatasets);

  const validationSchema = useMemo(
    () =>
      referenceBatchSchema({
        existingReferences,
        getDatasetLabel: labelForUri,
      }),
    [existingReferences, labelForUri],
  );

  return (
    <Formik<ReferenceBatch>
      initialValues={EMPTY_REFERENCE_BATCH}
      validateOnChange={submitted}
      validateOnBlur={submitted}
      validationSchema={validationSchema}
      onSubmit={(formValues, { setSubmitting }) => {
        onSuccess(toReferences(formValues).map(trimObjectWhitespace));
        setSubmitting(false);
        dialogRef.current?.close();
      }}
    >
      {({ errors, isSubmitting, submitForm, values, setFieldValue }) => (
        <ReferenceDialogBody
          heading={`${localization.add} ${localization.relation.toLowerCase()}`}
          submitLabel={localization.add}
          submitDisabled={
            isSubmitting || !values.referenceType || values.sources.length === 0
          }
          cancelDisabled={isSubmitting}
          onSubmit={() => {
            setSubmitted(true);
            submitForm();
          }}
          onCancel={() => dialogRef.current?.close()}
        >
          <FormChangeListener<ReferenceBatch>
            dialogRef={dialogRef}
            onChange={(batch) => onChange(toReferences(batch))}
            onClear={onDiscard}
          />
          <DuplicateCheck<ReferenceBatch>
            field="sources"
            isComplete={(batch) =>
              Boolean(batch.referenceType) && batch.sources.length > 0
            }
            liveValidation={submitted}
          />
          <RelationTypeField
            error={errors.referenceType}
            onChange={(value) => setFieldValue("referenceType", value)}
            value={values.referenceType}
          />
          <MultipleDatasetsField
            error={
              typeof errors.sources === "string" ? errors.sources : undefined
            }
            isAlreadyRelated={(source) =>
              existingReferences.some((reference) =>
                isSameReference(reference, {
                  referenceType: values.referenceType,
                  source,
                }),
              )
            }
            onChange={(sources) => setFieldValue("sources", sources)}
            searchHits={searchHits}
            searchQuery={searchQuery}
            searching={searching}
            setSearchQuery={setSearchQuery}
            value={values.sources}
          />
        </ReferenceDialogBody>
      )}
    </Formik>
  );
};
