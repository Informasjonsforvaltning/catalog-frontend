"use client";

import { ReferenceData } from "@catalog-frontend/types";
import { RecommendedDetailFields } from "./recommended-detail-fields";
import { MinimizedDetailFields } from "./minimized-detail-fields";

type Props = {
  referenceData: ReferenceData;
  isMobility?: boolean;
};

export const DetailsSection = ({ referenceData, isMobility }: Props) => {
  const {
    datasetTypes,
    provenanceActivityTypes,
    frequencies,
    currencies,
    qualityDimensions,
  } = referenceData;
  return (
    <div>
      <RecommendedDetailFields isMobility={isMobility} />
      <MinimizedDetailFields
        datasetTypes={datasetTypes}
        provenanceActivityTypes={provenanceActivityTypes}
        frequencies={frequencies}
        currencies={currencies}
        qualityDimensions={qualityDimensions}
        isMobility={isMobility}
      />
    </div>
  );
};
