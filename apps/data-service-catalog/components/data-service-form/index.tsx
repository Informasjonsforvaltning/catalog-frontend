"use client";
import { useEffect, useRef, useState } from "react";
import {
  localization,
  trimObjectWhitespace,
  deepMergeWithUndefinedHandling,
  formatISO,
  getTranslateText,
} from "@catalog-frontend/utils";
import {
  DataService,
  DataServiceReferenceData,
  DataServiceToBeCreated,
  StorageData,
} from "@catalog-frontend/types";
import {
  ConfirmModal,
  FormLayout,
  FormikAutoSaver,
  getFormNotifications,
  HelpMarkdown,
  Snackbar,
  NotificationCarousel,
  SnackbarSeverity,
  StickyFooterBar,
} from "@catalog-frontend/ui";
import { Formik, Form, FormikProps } from "formik";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  Spinner,
  Paragraph,
  Checkbox,
} from "@digdir/designsystemet-react";
import styles from "./data-service-form.module.css";
import { AboutSection } from "./components/about-section";
import { EndpointSection } from "./components/endpoint-section";
import { ContactPointSection } from "./components/contact-point-section";
import { FormatSection } from "./components/format-section";
import { DocumentationSection } from "./components/documentation-section";
import { AccessSection } from "./components/access-section";
import { DatasetSection } from "./components/dataset-section";
import { StatusSection } from "./components/status-section";
import {
  dataServiceValidationSchema,
  draftDataServiceValidationSchema,
} from "./utils/validation-schema";
import { dataServiceTemplate } from "./utils/data-service-initial-values";
import { DataStorage } from "@catalog-frontend/utils";
import { get, isEmpty, isEqual } from "lodash";
import classNames from "classnames";

const getErrorDigest = (error: unknown): string | undefined =>
  typeof error === "object" &&
  error !== null &&
  "digest" in error &&
  typeof error.digest === "string"
    ? error.digest
    : undefined;

type Props = {
  initialValues: DataService | DataServiceToBeCreated;
  searchEnv: string; // Environment variable to search service
  referenceData: DataServiceReferenceData;
  autoSaveStorage?: DataStorage<StorageData>;
  autoSave?: boolean;
  autoSaveId?: string;
  onCancel?: () => void;
  afterSubmit?: () => void;
  onSubmit?: (values: DataService) => Promise<DataService | undefined>;
  readOnly?: boolean;
  showSnackbarSuccessOnInit?: boolean;
  markDirty?: boolean;
};

const DataServiceForm = ({
  initialValues,
  searchEnv,
  referenceData,
  autoSaveStorage,
  autoSave = true,
  autoSaveId,
  onCancel,
  afterSubmit,
  onSubmit,
  readOnly = false,
  showSnackbarSuccessOnInit = false,
  markDirty = false,
}: Props) => {
  const searchParams = useSearchParams();
  const restoreOnRender = Boolean(searchParams.get("restore"));
  const { catalogId, dataServiceId } = useParams();
  const [validateOnChange, setValidateOnChange] = useState(false);
  const [isCanceled, setIsCanceled] = useState(false);
  const [ignoreRequired, setIgnoreRequired] = useState(false);
  const ignoreRequiredChanged = useRef(false);
  const ignoreRequiredNewKey = "dataServiceForm.ignoreRequired.new";
  const ignoreRequiredKey = autoSaveId
    ? `dataServiceForm.ignoreRequired.${autoSaveId}`
    : ignoreRequiredNewKey;
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] =
    useState<SnackbarSeverity>("success");
  const [snackbarFadeIn, setSnackbarFadeIn] = useState(true);
  const router = useRouter();
  const formikRef = useRef<FormikProps<DataService>>(null);

  const showSnackbarMessage = ({
    message,
    severity,
    fadeIn = true,
  }: {
    message: string;
    severity: SnackbarSeverity;
    fadeIn?: boolean;
  }) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarFadeIn(fadeIn);
    if (fadeIn) {
      setShowSnackbar(false);
      setTimeout(() => setShowSnackbar(true), 10);
    } else {
      setShowSnackbar(true);
    }
  };

  const handleCancel = (dirty: boolean) => () => {
    if (dirty) {
      setShowCancelConfirm(true);
    } else {
      handleConfirmCancel();
    }
  };

  const handleConfirmCancel = () => {
    setShowCancelConfirm(false);
    autoSaveStorage?.delete();
    setIsCanceled(true);

    if (onCancel) {
      onCancel();
    } else {
      router.push(
        dataServiceId
          ? `/catalogs/${catalogId}/data-services/${dataServiceId}`
          : `/catalogs/${catalogId}/data-services`,
      );
    }
  };

  const handleCloseConfirmCancel = () => {
    setShowCancelConfirm(false);
  };

  const restoreConfirmMessage = ({ values, lastChanged }: StorageData) => {
    const name =
      getTranslateText(values?.title) ||
      localization.dataServiceForm.alert.titleNotDefined;
    const lastChangedFormatted = formatISO(lastChanged, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    return (
      <>
        <Paragraph>{localization.alert.youHaveUnsavedChanges}</Paragraph>
        <Paragraph>
          <span className={styles.bold}>{name}</span> ({lastChangedFormatted})
        </Paragraph>
        <Paragraph className={styles.topMargin2}>
          {localization.alert.wantToRestoreChanges}
        </Paragraph>
      </>
    );
  };

  useEffect(() => {
    if (typeof sessionStorage === "undefined") {
      return;
    }
    const stored = sessionStorage.getItem(ignoreRequiredKey);
    if (stored !== null) {
      setIgnoreRequired(stored === "true");
      return;
    }
    const carriedOver = sessionStorage.getItem(ignoreRequiredNewKey);
    if (autoSaveId && carriedOver !== null) {
      sessionStorage.setItem(ignoreRequiredKey, carriedOver);
      sessionStorage.removeItem(ignoreRequiredNewKey);
      setIgnoreRequired(carriedOver === "true");
    }
  }, [ignoreRequiredKey, ignoreRequiredNewKey, autoSaveId]);

  const handleIgnoreRequiredChange = (checked: boolean) => {
    ignoreRequiredChanged.current = true;
    setValidateOnChange(true);
    setIgnoreRequired(checked);
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(ignoreRequiredKey, String(checked));
    }
  };

  useEffect(() => {
    if (ignoreRequiredChanged.current) {
      formikRef.current?.validateForm();
    }
  }, [ignoreRequired]);

  useEffect(() => {
    if (showSnackbarSuccessOnInit) {
      showSnackbarMessage({
        message: localization.snackbar.saveSuccessful,
        severity: "success",
        fadeIn: false,
      });
    }
  }, [showSnackbarSuccessOnInit]);

  return (
    <>
      <Formik
        innerRef={formikRef}
        initialValues={dataServiceTemplate(initialValues as DataService)}
        validationSchema={
          ignoreRequired
            ? draftDataServiceValidationSchema
            : dataServiceValidationSchema
        }
        validateOnChange={validateOnChange}
        validateOnBlur={validateOnChange}
        onSubmit={async (values: DataService, { setSubmitting, resetForm }) => {
          if (readOnly) {
            return;
          }

          const trimmedValues = trimObjectWhitespace(values);

          if (
            isEqual(
              dataServiceTemplate(trimmedValues),
              dataServiceTemplate(initialValues as DataService),
            )
          ) {
            resetForm();
            return;
          }

          if (onSubmit) {
            try {
              const newValues = await onSubmit(trimmedValues);

              showSnackbarMessage({
                message: localization.snackbar.saveSuccessful,
                severity: "success",
              });
              resetForm({
                values: dataServiceTemplate(newValues ?? trimmedValues),
              });

              // Discard stored data
              autoSaveStorage?.delete();

              if (afterSubmit) {
                afterSubmit();
              }
            } catch (error) {
              console.error("Failed to save data service:", error);
              const digest = getErrorDigest(error);
              showSnackbarMessage({
                message: digest
                  ? `${localization.snackbar.saveFailed} (${digest})`
                  : localization.snackbar.saveFailed,
                severity: "danger",
              });
            } finally {
              setSubmitting(false);
            }
          }
        }}
      >
        {({
          errors,
          dirty,
          isValid,
          isSubmitting,
          isValidating,
          submitForm,
          setValues,

          values,
          initialValues: formInitialValues,
        }) => {
          const notifications = getFormNotifications({
            isValid,
            hasUnsavedChanges: false,
          });
          const hasError = (fields: (keyof DataService)[]) =>
            fields.some((field) => Object.keys(errors).includes(field));

          const handleRestoreDataService = (data: StorageData) => {
            if (data?.id !== autoSaveId) {
              if (!data?.id) {
                window.location.replace(
                  `/catalogs/${catalogId}/data-services/new?restore=1`,
                );
                return false;
              }
              window.location.replace(
                `/catalogs/${catalogId}/data-services/${data.id}/edit?restore=1`,
              );
              return false;
            }

            const restoreValues: DataService = dataServiceTemplate(
              deepMergeWithUndefinedHandling({ ...initialValues }, data.values),
            );
            setValues(restoreValues);

            showSnackbarMessage({
              message: localization.snackbar.restoreSuccessful,
              severity: "success",
            });
            return true;
          };

          const dirtyFields = ((): string[] => {
            const dirtyFields: string[] = [];

            const isDirty = (name: string) => {
              const a = get(formInitialValues, name);
              const b = get(values, name);

              if (isEmpty(a) && isEmpty(b)) {
                return false;
              }

              return !isEqual(a, b);
            };

            [
              ...Object.keys({ ...formInitialValues, ...values }),
              "title",
              "description",
              "endpointUrl",
              "endpointDescriptions",
              "landingPage",
              "pages",
              "contactPoint",
              "formats",
              "license",
              "accessRights",
              "servesDataset",
              "status",
              "availability",
              "conformsTo",
            ].forEach((name) => {
              if (isDirty(name)) {
                dirtyFields.push(name);
              }
            });

            return dirtyFields;
          })();

          return (
            <>
              {autoSave && autoSaveStorage && (
                <FormikAutoSaver
                  id={autoSaveId}
                  storage={autoSaveStorage}
                  restoreOnRender={restoreOnRender}
                  onRestore={handleRestoreDataService}
                  confirmMessage={restoreConfirmMessage}
                />
              )}
              <div className="container">
                <Form>
                  <FormLayout>
                    <FormLayout.Section
                      id="about-section"
                      title={localization.dataServiceForm.heading.about}
                      subtitle={localization.dataServiceForm.subtitle.about}
                      required
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["title", "description"].includes(field),
                        )
                      }
                      error={hasError(["title", "version"])}
                    >
                      <AboutSection />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="endpoint-section"
                      title={localization.dataServiceForm.heading.endpoint}
                      subtitle={localization.dataServiceForm.subtitle.endpoint}
                      required
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["endpointUrl", "endpointDescriptions"].includes(
                            field,
                          ),
                        )
                      }
                      error={hasError(["endpointUrl", "endpointDescriptions"])}
                    >
                      <EndpointSection />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="documentation-section"
                      title={localization.dataServiceForm.heading.documentation}
                      subtitle={
                        localization.dataServiceForm.subtitle.documentation
                      }
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["landingPage", "pages", "conformsTo"].includes(
                            field,
                          ),
                        )
                      }
                      error={hasError(["landingPage", "pages", "conformsTo"])}
                    >
                      <DocumentationSection />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="format-section"
                      title={localization.dataServiceForm.heading.format}
                      subtitle={localization.dataServiceForm.subtitle.format}
                      changed={
                        markDirty &&
                        dirtyFields.some((field) => ["formats"].includes(field))
                      }
                      error={hasError(["formats"])}
                    >
                      <FormatSection />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="access-section"
                      title={localization.dataServiceForm.heading.access}
                      subtitle={localization.dataServiceForm.subtitle.access}
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["license", "accessRights"].includes(field),
                        )
                      }
                      error={hasError(["license", "accessRights"])}
                    >
                      <AccessSection
                        openLicenses={referenceData.openLicenses}
                        accessRights={referenceData.accessRights}
                        currencies={referenceData.currencies}
                      />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="dataset-section"
                      title={localization.dataServiceForm.heading.dataset}
                      subtitle={localization.dataServiceForm.subtitle.dataset}
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["servesDataset"].includes(field),
                        )
                      }
                      error={hasError(["servesDataset"])}
                    >
                      <DatasetSection searchEnv={searchEnv} />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="status-section"
                      title={localization.dataServiceForm.heading.status}
                      subtitle={localization.dataServiceForm.subtitle.status}
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["status", "availability"].includes(field),
                        )
                      }
                      error={hasError(["status"])}
                    >
                      <StatusSection
                        statuses={referenceData.distributionStatuses}
                        availabilities={referenceData.plannedAvailabilities}
                      />
                    </FormLayout.Section>

                    <FormLayout.Section
                      id="contact-point-section"
                      title={localization.dataServiceForm.heading.contactPoint}
                      subtitle={
                        localization.dataServiceForm.subtitle.contactPoint
                      }
                      required
                      changed={
                        markDirty &&
                        dirtyFields.some((field) =>
                          ["contactPoint"].includes(field),
                        )
                      }
                      error={hasError(["contactPoint"])}
                    >
                      <ContactPointSection />
                    </FormLayout.Section>
                  </FormLayout>
                </Form>
              </div>

              {showSnackbar && (
                <Snackbar fadeIn={snackbarFadeIn}>
                  <Snackbar.Item
                    severity={snackbarSeverity}
                    onClose={() => {
                      setShowSnackbar(false);
                    }}
                  >
                    {snackbarMessage}
                  </Snackbar.Item>
                </Snackbar>
              )}

              <StickyFooterBar>
                <div className={styles.footerContent}>
                  <Button
                    type="button"
                    disabled={
                      readOnly ||
                      isSubmitting ||
                      isValidating ||
                      isCanceled ||
                      !dirty
                    }
                    onClick={() => {
                      setValidateOnChange(true);
                      submitForm();
                    }}
                    data-testid="save-data-service-button"
                  >
                    {isSubmitting ? (
                      <Spinner aria-label={localization.saving} />
                    ) : (
                      localization.save
                    )}
                  </Button>
                  <Button
                    disabled={
                      readOnly || isSubmitting || isValidating || isCanceled
                    }
                    onClick={handleCancel(dirty)}
                    variant="secondary"
                    data-testid="cancel-data-service-button"
                  >
                    {localization.button.cancel}
                  </Button>
                  <div className={styles.verticalLine} />
                  <div
                    className={classNames(
                      styles.flex,
                      styles.gap2,
                      styles.noWrap,
                    )}
                  >
                    <Checkbox
                      label={
                        localization.dataServiceForm.fieldLabel.ignoreRequired
                      }
                      value="ignoreRequired"
                      checked={ignoreRequired}
                      onChange={(e) =>
                        handleIgnoreRequiredChange(e.target.checked)
                      }
                    />
                    <HelpMarkdown
                      aria-label={`Help ${localization.dataServiceForm.fieldLabel.ignoreRequired}`}
                    >
                      {localization.dataServiceForm.alert.ignoreRequired}
                    </HelpMarkdown>
                  </div>
                </div>
                {notifications.length > 0 && (
                  <NotificationCarousel notifications={notifications} />
                )}
              </StickyFooterBar>
            </>
          );
        }}
      </Formik>
      {showCancelConfirm && (
        <ConfirmModal
          title={localization.confirm.exitForm.title}
          content={localization.confirm.exitForm.message}
          onSuccess={handleConfirmCancel}
          onCancel={handleCloseConfirmCancel}
        />
      )}
    </>
  );
};

export default DataServiceForm;
