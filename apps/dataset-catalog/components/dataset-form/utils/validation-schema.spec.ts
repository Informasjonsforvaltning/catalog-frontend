import { localization } from "@catalog-frontend/utils";
import { Schema } from "yup";
import {
  distributionModalSchema,
  draftDatasetSchema,
  editReferenceSchema,
  mobilityDistributionSectionSchema,
  referenceBatchSchema,
} from "./validation-schema";

jest.mock("@catalog-frontend/ui", () => {
  const Yup = jest.requireActual("yup");
  return {
    costValidationSchema: () => Yup.object(),
    standardSchema: Yup.object(),
    uriWithLabelSchema: Yup.object(),
  };
});

const FILE_TYPE = "http://publications.europa.eu/resource/authority/file-type";
const MEDIA_TYPE = "https://www.iana.org/assignments/media-types";

const distribution = {
  accessURL: ["https://example.com"],
};

const validationErrors = async (schema: Schema, value: object) =>
  schema
    .validate(value, { abortEarly: false })
    .then(() => [])
    .catch((error) => error.errors);

describe("distributionModalSchema", () => {
  it("accepts one format and one media type", async () => {
    expect(
      await validationErrors(distributionModalSchema, {
        ...distribution,
        format: [`${FILE_TYPE}/CSV`],
        mediaType: [`${MEDIA_TYPE}/text/csv`],
      }),
    ).toEqual([]);
  });

  it("rejects more than one format and media type", async () => {
    expect(
      await validationErrors(distributionModalSchema, {
        ...distribution,
        format: [`${FILE_TYPE}/CSV`, `${FILE_TYPE}/JSON`],
        mediaType: [`${MEDIA_TYPE}/text/csv`, `${MEDIA_TYPE}/application/json`],
      }),
    ).toEqual([
      localization.datasetForm.validation.singleFormat,
      localization.datasetForm.validation.singleMediaType,
    ]);
  });
});

describe("mobilityDistributionSectionSchema", () => {
  it("rejects more than one format", async () => {
    expect(
      await validationErrors(mobilityDistributionSectionSchema, {
        ...distribution,
        mobilityDataStandard: "https://example.com/standard",
        rights: { type: "https://example.com/rights" },
        format: [`${FILE_TYPE}/CSV`, `${FILE_TYPE}/JSON`],
      }),
    ).toEqual([localization.datasetForm.validation.singleFormat]);
  });
});

const SEE_ALSO = "http://www.w3.org/2000/01/rdf-schema#seeAlso";
const REPLACES = "http://purl.org/dc/terms/replaces";
const DATASET_A = "https://example.com/datasets/a";
const DATASET_B = "https://example.com/datasets/b";
const DATASET_C = "https://example.com/datasets/c";

const existingReferences = [
  { referenceType: SEE_ALSO, source: DATASET_A },
  { referenceType: SEE_ALSO, source: DATASET_B },
];

const datasetTitles: Record<string, string> = {
  [DATASET_A]: "Datasett A",
  [DATASET_B]: "Datasett B",
};

const getDatasetLabel = (uri: string) => datasetTitles[uri] ?? uri;

const duplicateMessage = (labels: string) =>
  String(
    localization.formatString(
      localization.datasetForm.validation.duplicateRelation,
      labels,
    ),
  );

describe("referenceBatchSchema", () => {
  it("accepts a relation type with several datasets", async () => {
    expect(
      await validationErrors(referenceBatchSchema(), {
        referenceType: SEE_ALSO,
        sources: [DATASET_A, DATASET_B, DATASET_C],
      }),
    ).toEqual([]);
  });

  it("requires a relation type and at least one dataset", async () => {
    expect(
      await validationErrors(referenceBatchSchema(), {
        referenceType: "",
        sources: [],
      }),
    ).toEqual([
      localization.datasetForm.validation.relation,
      localization.datasetForm.validation.relation,
    ]);
  });

  it("rejects datasets already related with the same relation type", async () => {
    expect(
      await validationErrors(
        referenceBatchSchema({ existingReferences, getDatasetLabel }),
        {
          referenceType: SEE_ALSO,
          sources: [DATASET_A, DATASET_C, DATASET_B],
        },
      ),
    ).toEqual([duplicateMessage("Datasett A, Datasett B")]);
  });

  it("falls back to the dataset uri when no label is available", async () => {
    expect(
      await validationErrors(referenceBatchSchema({ existingReferences }), {
        referenceType: SEE_ALSO,
        sources: [DATASET_A],
      }),
    ).toEqual([duplicateMessage(DATASET_A)]);
  });

  it("accepts an existing dataset with a different relation type", async () => {
    expect(
      await validationErrors(
        referenceBatchSchema({ existingReferences, getDatasetLabel }),
        {
          referenceType: REPLACES,
          sources: [DATASET_A, DATASET_B],
        },
      ),
    ).toEqual([]);
  });
});

describe("editReferenceSchema", () => {
  it("accepts the reference being edited unchanged", async () => {
    expect(
      await validationErrors(
        editReferenceSchema({ existingReferences, index: 0, getDatasetLabel }),
        existingReferences[0],
      ),
    ).toEqual([]);
  });

  it("rejects an edit that duplicates another reference", async () => {
    expect(
      await validationErrors(
        editReferenceSchema({ existingReferences, index: 0, getDatasetLabel }),
        { referenceType: SEE_ALSO, source: DATASET_B },
      ),
    ).toEqual([duplicateMessage("Datasett B")]);
  });

  it("accepts an edit to a dataset that is not related yet", async () => {
    expect(
      await validationErrors(
        editReferenceSchema({ existingReferences, index: 0, getDatasetLabel }),
        { referenceType: SEE_ALSO, source: DATASET_C },
      ),
    ).toEqual([]);
  });

  it("requires both relation type and dataset", async () => {
    expect(
      await validationErrors(
        editReferenceSchema({ existingReferences, index: 0 }),
        { referenceType: "", source: "" },
      ),
    ).toEqual([
      localization.datasetForm.validation.relation,
      localization.datasetForm.validation.relation,
    ]);
  });
});

describe("draftDatasetSchema qualifiedAttributions", () => {
  const dataset = {
    catalogId: "123456789",
    title: { nb: "Tittel" },
  };

  it("rejects the publisher as qualified attribution", async () => {
    expect(
      await validationErrors(draftDatasetSchema, {
        ...dataset,
        qualifiedAttributions: ["987654321", "123456789"],
      }),
    ).toEqual([
      localization.datasetForm.validation.qualifiedAttributionIsPublisher,
    ]);
  });

  it("accepts other organizations", async () => {
    expect(
      await validationErrors(draftDatasetSchema, {
        ...dataset,
        qualifiedAttributions: ["987654321"],
      }),
    ).toEqual([]);
  });
});
