"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeftIcon } from "@navikt/aksel-icons";
import { LocalDataStorage, localization } from "@catalog-frontend/utils";
import type {
  InformationModel,
  InformationModelFormValues,
  ReferenceDataCode,
  StorageData,
} from "@catalog-frontend/types";
import { Button, ButtonBar, ConfirmModal } from "@catalog-frontend/ui";
import InformationModelForm from "../../../../../../components/information-model-form";
import { updateInformationModel } from "../../../../../../app/actions/actions";
import { toInformationModelFormValues } from "../../../../../../utils/information-model-dto";

type EditPageProps = {
  catalogId: string;
  informationModel: InformationModel;
  statuses: ReferenceDataCode[];
  searchEnv: string;
};

export const EditPage = ({
  catalogId,
  informationModel,
  statuses,
  searchEnv,
}: EditPageProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const dataStorage = new LocalDataStorage<StorageData>({
    key: "informationModelForm",
    secondaryKeys: {
      relation: "informationModelFormRelation",
      hasFormat: "informationModelFormHasFormat",
    },
  });

  const lastSavedRef = useRef(informationModel);

  const handleUpdate = async (values: InformationModelFormValues) => {
    const updated = await updateInformationModel(
      catalogId,
      lastSavedRef.current,
      values,
    );
    lastSavedRef.current = updated;
    return toInformationModelFormValues(updated);
  };

  const handleCancel = () => {
    window.location.replace(
      `/catalogs/${catalogId}/information-models/${informationModel.id}`,
    );
  };

  const handleGotoOverview = () => {
    dataStorage.delete();
    window.location.replace(`/catalogs/${catalogId}/information-models`);
  };

  useEffect(() => {
    if (searchParams.get("created") === "true") {
      setShowSnackbar(true);

      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete("created");

      const newUrl =
        newParams.toString().length > 0
          ? `${pathname}?${newParams.toString()}`
          : pathname;

      window.history.replaceState(null, "", newUrl);
    }
  }, [searchParams, pathname]);

  return (
    <>
      {showCancelConfirm && (
        <ConfirmModal
          title={localization.confirm.exitForm.title}
          content={localization.confirm.exitForm.message}
          onSuccess={handleGotoOverview}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}
      <ButtonBar>
        <Button
          variant="tertiary"
          color="second"
          onClick={() => setShowCancelConfirm(true)}
        >
          <ArrowLeftIcon fontSize="1.25em" />
          {localization.button.backToOverview}
        </Button>
      </ButtonBar>
      <InformationModelForm
        initialValues={toInformationModelFormValues(informationModel)}
        statuses={statuses}
        searchEnv={searchEnv}
        autoSaveStorage={dataStorage}
        autoSaveId={informationModel.id}
        onSubmit={handleUpdate}
        onCancel={handleCancel}
        showSnackbarSuccessOnInit={showSnackbar}
      />
    </>
  );
};
