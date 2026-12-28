"use client";

import {
  DialogActions,
  useDebounce,
  useSearchDatasetSuggestions,
} from "@catalog-frontend/ui";
import { localization } from "@catalog-frontend/utils";
import { Button, Dialog, Heading } from "@digdir/designsystemet-react";
import cn from "classnames";
import { useFormikContext } from "formik";
import {
  Fragment,
  ReactElement,
  ReactNode,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "../../dataset-form.module.css";
import { DatasetOption, getDatasetLabel } from "./reference-fields";

export const useDatasetLabelLookup = (datasets: DatasetOption[]) =>
  useMemo(() => {
    const labels = new Map(
      datasets.map((dataset) => [dataset.uri, getDatasetLabel(dataset)]),
    );
    return (uri: string) => labels.get(uri) ?? uri;
  }, [datasets]);

export const useDatasetSearch = (searchEnv: string) => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery);
  const { data: searchHits, isFetching: searching } =
    useSearchDatasetSuggestions(searchEnv, debouncedSearchQuery);

  return { searchQuery, setSearchQuery, searchHits, searching };
};

type FormChangeListenerProps<T> = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onChange: (values: T) => void;
  onClear: () => void;
};

export const FormChangeListener = <T,>({
  dialogRef,
  onChange,
  onClear,
}: FormChangeListenerProps<T>) => {
  const { values, dirty } = useFormikContext<T>();
  const hasDraft = useRef(false);

  useEffect(() => {
    if (!dialogRef.current?.open) return;

    if (dirty) {
      hasDraft.current = true;
      onChange(values);
    } else if (hasDraft.current) {
      hasDraft.current = false;
      onClear();
    }
  }, [values, dirty]);

  return null;
};

type DuplicateCheckProps<T> = {
  field: keyof T & string;
  isComplete: (values: T) => boolean;
  liveValidation: boolean;
};

export const DuplicateCheck = <T,>({
  field,
  isComplete,
  liveValidation,
}: DuplicateCheckProps<T>) => {
  const { values, dirty, validateField, setFieldError } = useFormikContext<T>();
  const complete = isComplete(values);

  useEffect(() => {
    if (!dirty || liveValidation) return;

    if (complete) {
      validateField(field);
    } else {
      setFieldError(field, undefined);
    }
  }, [values, dirty, complete, liveValidation]);

  return null;
};

type ReferenceDialogProps = {
  trigger: ReactElement;
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
  children: ReactNode;
};

export const ReferenceDialog = ({
  trigger,
  dialogRef,
  onClose,
  children,
}: ReferenceDialogProps) => {
  const [contentKey, setContentKey] = useState(0);

  return (
    <Dialog.TriggerContext>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog
        ref={dialogRef}
        onClose={() => {
          onClose();
          // Remounting discards form state and the uncontrolled search input
          setContentKey((key) => key + 1);
        }}
      >
        <Fragment key={contentKey}>{children}</Fragment>
      </Dialog>
    </Dialog.TriggerContext>
  );
};

type ReferenceDialogBodyProps = {
  heading: string;
  submitLabel: string;
  submitDisabled: boolean;
  cancelDisabled: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  children: ReactNode;
};

export const ReferenceDialogBody = ({
  heading,
  submitLabel,
  submitDisabled,
  cancelDisabled,
  onSubmit,
  onCancel,
  children,
}: ReferenceDialogBodyProps) => (
  <>
    <Heading data-size="xs">{heading}</Heading>

    <div className={cn(styles.modalContent, styles.fieldContainer)}>
      {children}
    </div>

    <DialogActions>
      <Button
        type="button"
        disabled={submitDisabled}
        onClick={onSubmit}
        data-size="sm"
      >
        {submitLabel}
      </Button>
      <Button
        variant="secondary"
        type="button"
        onClick={onCancel}
        disabled={cancelDisabled}
        data-size="sm"
      >
        {localization.button.cancel}
      </Button>
    </DialogActions>
  </>
);
