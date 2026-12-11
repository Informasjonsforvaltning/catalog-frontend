jest.mock("@catalog-frontend/utils", () => ({
  ...jest.requireActual("../../../libs/utils/src/lib/version"),
  removeEmptyValues: jest.requireActual(
    "../../../libs/utils/src/lib/object-manipulation",
  ).removeEmptyValues,
}));

import { InformationModel } from "@catalog-frontend/types";
import {
  toInformationModelFormValues,
  toInformationModelPatch,
  toInformationModelRegistration,
} from "./information-model-dto";

const serverModel: InformationModel = {
  id: "c40dfa35-5753-4db9-a918-2257ee0b32c9",
  catalogId: "555111098",
  uri: "https://example.com/information-models/c40dfa35-5753-4db9-a918-2257ee0b32c9",
  created: "2026-01-01T00:00:00Z",
  lastModified: "2026-01-02T00:00:00Z",
  published: false,
  publishedDate: null,
  latestPublishedVersionId: null,
  version: {
    id: "0b3e6a52-3f0c-4f43-9a0e-0d9d3c1c2b11",
    resourceId: "c40dfa35-5753-4db9-a918-2257ee0b32c9",
    number: "1.2.0",
    published: false,
    publishedDate: null,
    archived: false,
    latestPublished: false,
    created: "2026-01-01T00:00:00Z",
    lastModified: "2026-01-02T00:00:00Z",
  },
  content: {
    title: { nb: "Modell" },
    description: { nb: "Beskrivelse" },
  },
};

describe("toInformationModelFormValues", () => {
  test("flattens content and parses the version number", () => {
    expect(toInformationModelFormValues(serverModel)).toEqual({
      title: { nb: "Modell" },
      description: { nb: "Beskrivelse" },
      version: { major: 1, minor: 2, patch: 0 },
    });
  });
});

describe("toInformationModelRegistration", () => {
  test("puts the version number beside the content", () => {
    expect(
      toInformationModelRegistration({
        title: { nb: "Modell" },
        version: { major: 2, minor: 0, patch: 1 },
      }),
    ).toEqual({
      version: { number: "2.0.1" },
      content: expect.objectContaining({ title: { nb: "Modell" } }),
    });
  });

  test("leaves the version out when the form has none, so the backend assigns 0.1.0", () => {
    const registration = toInformationModelRegistration({
      title: { nb: "Modell" },
      version: null,
    });
    expect(registration).not.toHaveProperty("version");
    expect(registration.content).not.toHaveProperty("version");
  });
});

describe("toInformationModelPatch", () => {
  test("emits no operations when nothing changed", () => {
    expect(
      toInformationModelPatch(
        serverModel,
        toInformationModelFormValues(serverModel),
      ),
    ).toEqual([]);
  });

  test("addresses content changes under /content", () => {
    expect(
      toInformationModelPatch(serverModel, {
        ...toInformationModelFormValues(serverModel),
        title: { nb: "Ny tittel" },
      }),
    ).toEqual([
      { op: "replace", path: "/content/title/nb", value: "Ny tittel" },
    ]);
  });

  test("replaces /version/number when the version changes", () => {
    expect(
      toInformationModelPatch(serverModel, {
        ...toInformationModelFormValues(serverModel),
        version: { major: 1, minor: 3, patch: 0 },
      }),
    ).toEqual([{ op: "replace", path: "/version/number", value: "1.3.0" }]);
  });

  test("keeps the current version number when the form version is cleared", () => {
    expect(
      toInformationModelPatch(serverModel, {
        ...toInformationModelFormValues(serverModel),
        version: null,
      }),
    ).toEqual([]);
  });
});
