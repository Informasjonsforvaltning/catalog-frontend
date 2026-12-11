import {
  FieldsetDivider,
  FormikLanguageFieldset,
  Select,
  TextareaWithPrefix,
  TitleWithHelpTextAndTag,
  VersionFieldset,
} from "@catalog-frontend/ui";
import {
  InformationModelFormValues,
  ReferenceDataCode,
} from "@catalog-frontend/types";
import { getTranslateText, localization } from "@catalog-frontend/utils";
import { Fieldset, Textfield } from "@digdir/designsystemet-react";
import { Field, useFormikContext } from "formik";
import { CreatorSection } from "./creator-section";

type Props = {
  statuses: ReferenceDataCode[];
};

export const AboutSection = ({ statuses }: Props) => {
  const errors = useFormikContext<InformationModelFormValues>()?.errors;

  return (
    <div>
      <FormikLanguageFieldset
        name="title"
        data-testid="information-model-title-fieldset"
        as={Textfield}
        legend={
          <TitleWithHelpTextAndTag
            tagTitle={localization.tag.required}
            helpText={localization.informationModelForm.helptext.title}
          >
            {localization.informationModelForm.fieldLabel.title}
          </TitleWithHelpTextAndTag>
        }
      />

      <FieldsetDivider />

      <FormikLanguageFieldset
        name="description"
        data-testid="information-model-description-fieldset"
        as={TextareaWithPrefix}
        legend={
          <TitleWithHelpTextAndTag
            helpText={localization.informationModelForm.helptext.description}
            tagTitle={localization.tag.recommended}
            tagColor="info"
          >
            {localization.informationModelForm.fieldLabel.description}
          </TitleWithHelpTextAndTag>
        }
      />

      <FieldsetDivider />

      <Fieldset data-size="sm">
        <Fieldset.Legend>
          <TitleWithHelpTextAndTag
            helpText={localization.informationModelForm.helptext.status}
          >
            {localization.informationModelForm.fieldLabel.status}
          </TitleWithHelpTextAndTag>
        </Fieldset.Legend>
        <Field
          as={Select}
          name="status"
          aria-label={localization.informationModelForm.fieldLabel.status}
        >
          <option value="">{localization.informationModelForm.noStatus}</option>
          {statuses.map((status) => (
            <option key={status.code} value={status.uri}>
              {getTranslateText(status.label)}
            </option>
          ))}
        </Field>
      </Fieldset>

      <FieldsetDivider />

      <CreatorSection />

      <FieldsetDivider />

      <Field
        as={Textfield}
        name="homepage"
        data-size="sm"
        placeholder="https://"
        label={
          <TitleWithHelpTextAndTag
            helpText={localization.informationModelForm.helptext.homepage}
          >
            {localization.informationModelForm.fieldLabel.homepage}
          </TitleWithHelpTextAndTag>
        }
        error={errors?.homepage}
      />

      <FieldsetDivider />

      <VersionFieldset
        name="version"
        label={localization.informationModelForm.fieldLabel.version}
        helpText={localization.informationModelForm.helptext.version}
      />

      <FieldsetDivider />

      <Field
        as={Textfield}
        style={{ width: "fit-content" }}
        type="date"
        name="issued"
        data-size="sm"
        label={
          <TitleWithHelpTextAndTag
            helpText={localization.informationModelForm.helptext.issued}
          >
            {localization.informationModelForm.fieldLabel.issued}
          </TitleWithHelpTextAndTag>
        }
        error={errors?.issued}
      />

      <FieldsetDivider />

      <Field
        as={Textfield}
        style={{ width: "fit-content" }}
        type="date"
        name="modified"
        data-size="sm"
        label={
          <TitleWithHelpTextAndTag
            helpText={localization.informationModelForm.helptext.modified}
          >
            {localization.informationModelForm.fieldLabel.modified}
          </TitleWithHelpTextAndTag>
        }
        error={errors?.modified}
      />
    </div>
  );
};
