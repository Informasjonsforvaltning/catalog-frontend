import { localization } from "@catalog-frontend/utils";
import {
  distributionModalSchema,
  mobilityDistributionSectionSchema,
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

const validationErrors = async (
  schema: typeof distributionModalSchema,
  value: object,
) =>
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
