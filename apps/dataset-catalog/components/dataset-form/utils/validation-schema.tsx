import {
  FlexiblePrecision,
  httpsRegex,
  localization,
  parseFlexibleDate,
  telephoneNumberRegex,
} from "@catalog-frontend/utils";
import {
  costValidationSchema,
  standardSchema,
  uriWithLabelSchema,
} from "@catalog-frontend/ui";
import { Reference } from "@catalog-frontend/types";
import * as Yup from "yup";
import { isEmpty } from "lodash";
import { isSameReference } from "./reference-draft";

const contactPointDraftValidationSchema = Yup.array().of(
  Yup.object().shape({
    email: Yup.string()
      .email(localization.validation.invalidEmail)
      .notRequired(),
    phone: Yup.string()
      .matches(telephoneNumberRegex, localization.validation.invalidPhone)
      .notRequired(),
    url: Yup.string()
      .matches(httpsRegex, localization.validation.invalidProtocol)
      .url(localization.validation.invalidUrl)
      .notRequired(),
  }),
);

const contactPointConfirmValidationSchema = Yup.array()
  .of(
    Yup.object().shape({
      name: Yup.object()
        .shape({
          nb: Yup.string()
            .label(
              `${localization.datasetForm.fieldLabel.contactName} (${localization.language.nb})`,
            )
            .notRequired(),
          nn: Yup.string()
            .label(
              `${localization.datasetForm.fieldLabel.contactName} (${localization.language.nn})`,
            )
            .notRequired(),
          en: Yup.string()
            .label(
              `${localization.datasetForm.fieldLabel.contactName} (${localization.language.en})`,
            )
            .notRequired(),
        })
        .test(
          "contact-name-test",
          localization.validation.oneLanguageRequired,
          (name) => {
            if (!name) {
              return false;
            }
            return !!(name.nb || name.nn || name.en);
          },
        ),
      email: Yup.string()
        .email(localization.validation.invalidEmail)
        .notRequired(),
      phone: Yup.string()
        .matches(telephoneNumberRegex, localization.validation.invalidPhone)
        .notRequired(),
      url: Yup.string()
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl)
        .notRequired(),
    }),
  )
  .test(
    "contact-has-at-least-one-value-field",
    localization.datasetForm.validation.contactPoints,
    (contactPoints) => {
      if (!contactPoints || contactPoints.length === 0) {
        return false;
      }
      const firstContactPoint = contactPoints[0];
      return !!(
        firstContactPoint.email ||
        firstContactPoint.phone ||
        firstContactPoint.url
      );
    },
  );

const reuserGuidelinesSchema = Yup.array().of(
  Yup.string()
    .matches(httpsRegex, localization.validation.invalidProtocol)
    .url(localization.validation.invalidUrl),
);

export const distributionSectionSchema = Yup.object().shape({
  accessURL: Yup.array()
    .of(
      Yup.string()
        .required(localization.datasetForm.validation.accessUrlRequired)
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    )
    .min(1, localization.datasetForm.validation.accessUrlRequired),
  downloadURL: Yup.array()
    .nullable()
    .of(
      Yup.string()
        .nullable()
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    ),
  conformsTo: Yup.array().of(standardSchema),
  page: Yup.array().of(
    Yup.string()
      .matches(httpsRegex, localization.validation.invalidProtocol)
      .url(localization.validation.invalidUrl),
  ),
  rights: Yup.object().shape({
    reuserGuidelines: reuserGuidelinesSchema,
  }),
});

const singleMediaTypeSchema = Yup.array()
  .nullable()
  .max(1, localization.datasetForm.validation.singleMediaType);

export const distributionModalSchema = distributionSectionSchema.shape({
  format: Yup.array()
    .nullable()
    .max(1, localization.datasetForm.validation.singleFormat),
  mediaType: singleMediaTypeSchema,
});

export const rightsSchema = Yup.object().shape({
  type: Yup.string().required(
    localization.datasetForm.validation.mobilityRights,
  ),
});

export const mobilityDistributionSectionSchema = Yup.object().shape({
  accessURL: Yup.array()
    .of(
      Yup.string()
        .required(localization.datasetForm.validation.accessUrlRequired)
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    )
    .min(1, localization.datasetForm.validation.accessUrlRequired),
  mobilityDataStandard: Yup.string().required(
    localization.datasetForm.validation.mobilityDataStandard,
  ),
  rights: rightsSchema,
  format: Yup.array()
    .min(1, localization.datasetForm.validation.format)
    .max(1, localization.datasetForm.validation.singleFormat)
    .required(localization.datasetForm.validation.format),
  mediaType: singleMediaTypeSchema,
  downloadURL: Yup.array()
    .nullable()
    .of(
      Yup.string()
        .nullable()
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    ),
  conformsTo: Yup.array().of(standardSchema),
  page: Yup.array().of(
    Yup.string()
      .matches(httpsRegex, localization.validation.invalidProtocol)
      .url(localization.validation.invalidUrl),
  ),
});

export const referenceSchema = Yup.object().shape({
  referenceType: Yup.string().required(
    localization.datasetForm.validation.relation,
  ),
  source: Yup.string().required(localization.datasetForm.validation.relation),
});

type DuplicateReferenceOptions = {
  existingReferences?: Reference[];
  getDatasetLabel?: (uri: string) => string;
};

const findDuplicateSources = (
  existingReferences: Reference[],
  referenceType: string | undefined,
  sources: string[],
) =>
  referenceType
    ? sources.filter((source) =>
        existingReferences.some((reference) =>
          isSameReference(reference, { referenceType, source }),
        ),
      )
    : [];

const duplicateRelationMessage = (
  duplicates: string[],
  getDatasetLabel: (uri: string) => string,
) =>
  String(
    localization.formatString(
      localization.datasetForm.validation.duplicateRelation,
      duplicates.map(getDatasetLabel).join(", "),
    ),
  );

export const referenceBatchSchema = ({
  existingReferences = [],
  getDatasetLabel = (uri) => uri,
}: DuplicateReferenceOptions = {}) =>
  Yup.object().shape({
    referenceType: Yup.string().required(
      localization.datasetForm.validation.relation,
    ),
    sources: Yup.array()
      .of(Yup.string().required(localization.datasetForm.validation.relation))
      .required(localization.datasetForm.validation.relation)
      .min(1, localization.datasetForm.validation.relation)
      .test("unique-reference", function (sources) {
        const duplicates = findDuplicateSources(
          existingReferences,
          this.parent.referenceType,
          sources ?? [],
        );
        return (
          duplicates.length === 0 ||
          this.createError({
            message: duplicateRelationMessage(duplicates, getDatasetLabel),
          })
        );
      }),
  });

export const editReferenceSchema = ({
  existingReferences = [],
  index,
  getDatasetLabel = (uri) => uri,
}: DuplicateReferenceOptions & { index: number }) => {
  const otherReferences = existingReferences.filter((_, i) => i !== index);

  return referenceSchema.shape({
    source: Yup.string()
      .required(localization.datasetForm.validation.relation)
      .test("unique-reference", function (source) {
        const duplicates = findDuplicateSources(
          otherReferences,
          this.parent.referenceType,
          source ? [source] : [],
        );
        return (
          duplicates.length === 0 ||
          this.createError({
            message: duplicateRelationMessage(duplicates, getDatasetLabel),
          })
        );
      }),
  });
};

const precisionToUnit = (
  precision: FlexiblePrecision,
): "year" | "month" | "day" =>
  precision === "yearMonth" ? "month" : precision === "year" ? "year" : "day";

export const dateSchema = Yup.object().shape({
  startDate: Yup.mixed()
    .nullable()
    .test({
      test(value) {
        if (!value) {
          return true;
        }

        if (parseFlexibleDate(value as string)) {
          return true;
        }

        return this.createError({
          message: localization.datasetForm.validation.temporalDateFormat,
          path: this.path,
        });
      },
    }),
  endDate: Yup.mixed()
    .nullable()
    .test({
      test(value) {
        if (!value) {
          return true;
        }

        const end = parseFlexibleDate(value as string);
        if (!end) {
          return this.createError({
            message: localization.datasetForm.validation.temporalDateFormat,
            path: this.path,
          });
        }

        const start = parseFlexibleDate(this.parent.startDate);
        if (!start) {
          return true;
        }

        const endBoundary = end.dateTime.endOf(precisionToUnit(end.precision));
        const startBoundary = start.dateTime.startOf(
          precisionToUnit(start.precision),
        );

        if (endBoundary >= startBoundary) {
          return true;
        }

        return this.createError({
          message: localization.datasetForm.validation.temporalDateOrder,
          path: this.path,
        });
      },
    }),
});

export const applicableLegislationSchema = Yup.object().shape(
  {
    title: Yup.object().shape({
      nb: Yup.string()
        .min(3, localization.uriWithLabel.validation.title)
        .label(`${localization.title} (${localization.language.nb})`)
        .notRequired(),
      nn: Yup.string()
        .min(3, localization.uriWithLabel.validation.title)
        .label(`${localization.title} (${localization.language.nn})`)
        .notRequired(),
      en: Yup.string()
        .min(3, localization.uriWithLabel.validation.title)
        .label(`${localization.title} (${localization.language.en})`)
        .notRequired(),
    }),
    references: Yup.array()
      .nullable()
      .of(
        Yup.string()
          .required(localization.validation.deleteFieldIfEmpty)
          .matches(httpsRegex, localization.validation.invalidProtocol)
          .url(localization.validation.invalidUrl),
      )
      .when("title", {
        is: (title: unknown) => isEmpty(title),
        then: (referencesSchema) =>
          referencesSchema.min(
            1,
            localization.applicableLegislation.validation,
          ),
        otherwise: (valueSchema) => valueSchema.notRequired().nullable(),
      }),
  },
  [["title", "references"]],
);

export const draftDatasetSchema = Yup.object().shape({
  title: Yup.object()
    .shape({
      nb: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.nb})`,
        )
        .notRequired(),
      nn: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.nn})`,
        )
        .notRequired(),
      en: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.en})`,
        )
        .notRequired(),
    })
    .test(
      "title-test",
      localization.validation.oneLanguageRequired,
      (title) => {
        if (!title) {
          return false;
        }
        return !!(title.nb || title.nn || title.en);
      },
    ),
  contactPoints: contactPointDraftValidationSchema,
  costs: Yup.array().of(costValidationSchema()),
  qualifiedAttributions: Yup.array()
    .of(Yup.string())
    .test(
      "not-publisher",
      localization.datasetForm.validation.qualifiedAttributionIsPublisher,
      (value, context) =>
        !context.parent.catalogId || !value?.includes(context.parent.catalogId),
    ),
});

export const confirmedDatasetSchema = draftDatasetSchema.shape({
  title: Yup.object()
    .shape({
      nb: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.nb})`,
        )
        .notRequired(),
      nn: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.nn})`,
        )
        .notRequired(),
      en: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.en})`,
        )
        .notRequired(),
    })
    .test(
      "title-test",
      localization.validation.oneLanguageRequired,
      (title) => {
        if (!title) {
          return false;
        }
        return !!(title.nb || title.nn || title.en);
      },
    ),
  description: Yup.object()
    .shape({
      nb: Yup.string()
        .label(
          `${localization.datasetForm.fieldLabel.description} (${localization.language.nb})`,
        )
        .min(5, localization.datasetForm.validation.description)
        .notRequired(),
      nn: Yup.string()
        .label(
          `${localization.datasetForm.fieldLabel.description} (${localization.language.nn})`,
        )
        .min(5, localization.datasetForm.validation.description)
        .notRequired(),
      en: Yup.string()
        .label(
          `${localization.datasetForm.fieldLabel.description} (${localization.language.en})`,
        )
        .min(5, localization.datasetForm.validation.description)
        .notRequired(),
    })
    .test(
      "description-test",
      localization.validation.oneLanguageRequired,
      (description) => {
        if (!description) {
          return false;
        }
        return !!(description.nb || description.nn || description.en);
      },
    ),
  temporal: Yup.array().of(dateSchema),
  euDataTheme: Yup.array()
    .min(1, localization.datasetForm.validation.euDataTheme)
    .required(localization.datasetForm.validation.euDataTheme),
  distribution: Yup.array().of(distributionSectionSchema),
  sample: Yup.array().of(distributionSectionSchema),
  landingPage: Yup.array()
    .nullable()
    .of(
      Yup.string()
        .nonNullable(localization.validation.deleteFieldIfEmpty)
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    ),
  page: Yup.array()
    .nullable()
    .of(
      Yup.string()
        .nonNullable(localization.validation.deleteFieldIfEmpty)
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    ),
  applicableLegislation: Yup.array().of(applicableLegislationSchema),
  conformsTo: Yup.array().of(standardSchema),
  informationModelsFromOtherSources: Yup.array().of(uriWithLabelSchema),
  references: Yup.array().of(referenceSchema),
  relations: Yup.array().of(uriWithLabelSchema),
  contactPoints: contactPointConfirmValidationSchema,
  costs: Yup.array().of(costValidationSchema()),
});

export const confirmedMobilityDatasetSchema = draftDatasetSchema.shape({
  title: Yup.object()
    .shape({
      nb: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.nb})`,
        )
        .notRequired(),
      nn: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.nn})`,
        )
        .notRequired(),
      en: Yup.string()
        .min(3, localization.datasetForm.validation.title)
        .label(
          `${localization.datasetForm.fieldLabel.title} (${localization.language.en})`,
        )
        .notRequired(),
    })
    .test(
      "title-test",
      localization.validation.oneLanguageRequired,
      (title) => {
        if (!title) {
          return false;
        }
        return !!(title.nb || title.nn || title.en);
      },
    ),
  description: Yup.object()
    .shape({
      nb: Yup.string()
        .label(
          `${localization.datasetForm.fieldLabel.description} (${localization.language.nb})`,
        )
        .min(5, localization.datasetForm.validation.description)
        .notRequired(),
      nn: Yup.string()
        .label(
          `${localization.datasetForm.fieldLabel.description} (${localization.language.nn})`,
        )
        .min(5, localization.datasetForm.validation.description)
        .notRequired(),
      en: Yup.string()
        .label(
          `${localization.datasetForm.fieldLabel.description} (${localization.language.en})`,
        )
        .min(5, localization.datasetForm.validation.description)
        .notRequired(),
    })
    .test(
      "description-test",
      localization.validation.oneLanguageRequired,
      (description) => {
        if (!description) {
          return false;
        }
        return !!(description.nb || description.nn || description.en);
      },
    ),
  spatial: Yup.array()
    .min(1, localization.datasetForm.validation.spatial)
    .required(localization.datasetForm.validation.spatial),
  frequency: Yup.string().required(
    localization.datasetForm.validation.frequency,
  ),
  mobilityTheme: Yup.array()
    .min(1, localization.datasetForm.validation.mobilityTheme)
    .required(localization.datasetForm.validation.mobilityTheme),
  distribution: Yup.array()
    .of(distributionSectionSchema)
    .min(1, localization.datasetForm.validation.distribution)
    .required(localization.datasetForm.validation.distribution),
  landingPage: Yup.array()
    .nullable()
    .of(
      Yup.string()
        .nonNullable(localization.validation.deleteFieldIfEmpty)
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    ),
  page: Yup.array()
    .nullable()
    .of(
      Yup.string()
        .nonNullable(localization.validation.deleteFieldIfEmpty)
        .matches(httpsRegex, localization.validation.invalidProtocol)
        .url(localization.validation.invalidUrl),
    ),
  conformsTo: Yup.array().of(standardSchema),
  informationModelsFromOtherSources: Yup.array().of(uriWithLabelSchema),
  references: Yup.array().of(referenceSchema),
  relations: Yup.array().of(uriWithLabelSchema),
  contactPoints: contactPointConfirmValidationSchema,
  costs: Yup.array().of(costValidationSchema()),
});
