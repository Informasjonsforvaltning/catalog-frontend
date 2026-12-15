import { localization } from "@catalog-frontend/utils";
import { getQualityAnnotationsForDisplay } from "./get-quality-annotations";

describe("getQualityAnnotationsForDisplay", () => {
  it("shows authoritative source first without body", () => {
    const result = getQualityAnnotationsForDisplay({
      isAuthoritative: true,
      qualityAnnotations: [{ inDimension: [], hasBody: { nb: "Merknad" } }],
    });

    expect(result).toEqual([
      {
        hasBody: {},
        dimensionLabels: [localization.datasetForm.fieldLabel.isAuthoritative],
      },
      { hasBody: { nb: "Merknad" }, dimensionLabels: [] },
    ]);
  });

  it("omits authoritative source when not set", () => {
    expect(getQualityAnnotationsForDisplay({ isAuthoritative: false })).toEqual(
      [],
    );
  });
});
