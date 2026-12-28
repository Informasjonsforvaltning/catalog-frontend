"use client";

import { Reference, Search } from "@catalog-frontend/types";
import { EditButton } from "@catalog-frontend/ui";
import { localization, trimObjectWhitespace } from "@catalog-frontend/utils";
import { Formik } from "formik";
import { isEmpty } from "lodash";
import { RefObject, useMemo, useRef, useState } from "react";
import { isSameReference } from "../../utils/reference-draft";
import { editReferenceSchema } from "../../utils/validation-schema";
import { SingleDatasetField, RelationTypeField } from "./reference-fields";
import {
  DuplicateCheck,
  FormChangeListener,
  ReferenceDialog,
  ReferenceDialogBody,
  useDatasetLabelLookup,
  useDatasetSearch,
} from "./reference-modal-shared";

type EditReferenceModalProps = {
  searchEnv: string;
  existingReferences: Reference[];
  index: number;
  template: Reference;
  initialDatasets: Search.SearchObject[];
  onSuccess: (values: Reference) => void;
  onChange: (values: Reference) => void;
  onDiscard: () => void;
};

type EditReferenceFormProps = EditReferenceModalProps & {
  dialogRef: RefObject<HTMLDialogElement | null>;
};

const hasNoFieldValues = (values: Reference) => {
  if (!values) return true;
  return isEmpty(values?.referenceType) && isEmpty(values?.source);
};

export const EditReferenceModal = (props: EditReferenceModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <ReferenceDialog
      trigger={<EditButton />}
      dialogRef={dialogRef}
      onClose={props.onDiscard}
    >
      <EditReferenceForm {...props} dialogRef={dialogRef} />
    </ReferenceDialog>
  );
};

const EditReferenceForm = ({
  dialogRef,
  searchEnv,
  existingReferences,
  index,
  template,
  initialDatasets,
  onSuccess,
  onChange,
  onDiscard,
}: EditReferenceFormProps) => {
  const [submitted, setSubmitted] = useState(false);
  const { searchQuery, setSearchQuery, searchHits, searching } =
    useDatasetSearch(searchEnv);
  const labelForUri = useDatasetLabelLookup(initialDatasets);

  const validationSchema = useMemo(
    () =>
      editReferenceSchema({
        existingReferences,
        index,
        getDatasetLabel: labelForUri,
      }),
    [existingReferences, index, labelForUri],
  );

  return (
    <Formik<Reference>
      initialValues={template}
      enableReinitialize={true}
      validateOnChange={submitted}
      validateOnBlur={submitted}
      validationSchema={validationSchema}
      onSubmit={(formValues, { setSubmitting }) => {
        onSuccess(trimObjectWhitespace(formValues));
        setSubmitting(false);
        dialogRef.current?.close();
      }}
    >
      {({ errors, isSubmitting, submitForm, values, dirty, setFieldValue }) => (
        <ReferenceDialogBody
          heading={`${localization.edit} ${localization.relation.toLowerCase()}`}
          submitLabel={localization.update}
          submitDisabled={isSubmitting || !dirty || hasNoFieldValues(values)}
          cancelDisabled={isSubmitting}
          onSubmit={() => {
            setSubmitted(true);
            submitForm();
          }}
          onCancel={() => dialogRef.current?.close()}
        >
          <FormChangeListener<Reference>
            dialogRef={dialogRef}
            onChange={(reference) => onChange({ ...reference })}
            onClear={onDiscard}
          />
          <DuplicateCheck<Reference>
            field="source"
            isComplete={(reference) =>
              Boolean(reference.referenceType) && Boolean(reference.source)
            }
            liveValidation={submitted}
          />
          <RelationTypeField
            error={errors.referenceType}
            onChange={(value) => setFieldValue("referenceType", value)}
            value={values.referenceType}
          />
          <SingleDatasetField
            errors={errors}
            initialDatasets={initialDatasets}
            isAlreadyRelated={(source) =>
              existingReferences.some(
                (reference, i) =>
                  i !== index &&
                  isSameReference(reference, {
                    referenceType: values.referenceType,
                    source,
                  }),
              )
            }
            searchHits={searchHits}
            searchQuery={searchQuery}
            searching={searching}
            setFieldValue={setFieldValue}
            setSearchQuery={setSearchQuery}
            values={values}
          />
        </ReferenceDialogBody>
      )}
    </Formik>
  );
};
