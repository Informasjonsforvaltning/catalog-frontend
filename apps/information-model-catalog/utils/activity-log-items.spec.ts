import {
  InformationModel,
  ResourceHistoryEntry,
} from "@catalog-frontend/types";
import { localization } from "@catalog-frontend/utils";
import { toActivityLogItems } from "./activity-log-items";

const catalogId = "123456789";
const modelId = "0a1b2c3d-4e5f-6071-8293-a4b5c6d7e8f9";

const entry = (
  overrides: Partial<ResourceHistoryEntry> = {},
): ResourceHistoryEntry => ({
  id: "change-1",
  catalogId,
  resourceId: modelId,
  person: { id: "user-1", name: "Ola Nordmann", email: "ola@example.com" },
  datetime: "2026-12-01T10:00:00Z",
  operations: [{ op: "replace", path: "/content/title/nb", value: "Ny" }],
  ...overrides,
});

const model: InformationModel = {
  id: modelId,
  catalogId,
  created: "2026-11-01T10:00:00Z",
  published: false,
  version: {
    id: "version-1",
    resourceId: modelId,
    number: "0.1.0",
    published: false,
    archived: false,
    latestPublished: false,
    created: "2026-11-01T10:00:00Z",
  },
  content: { title: { nb: "Modell" } },
};

describe("toActivityLogItems", () => {
  it("names each change after its model and links to it", () => {
    expect(toActivityLogItems(catalogId, [entry()], [model])).toEqual([
      {
        id: "change-1",
        title: "Modell",
        href: `/catalogs/${catalogId}/information-models/${modelId}`,
        datetime: "2026-12-01T10:00:00Z",
        personName: "Ola Nordmann",
      },
    ]);
  });

  it("falls back to no name when the model is unknown", () => {
    const [item] = toActivityLogItems(catalogId, [entry()], []);
    expect(item.title).toBe(localization.noName);
  });

  it("falls back to the email when the token had no name", () => {
    const [item] = toActivityLogItems(
      catalogId,
      [entry({ person: { id: "user-1", email: "ola@example.com" } })],
      [model],
    );
    expect(item.personName).toBe("ola@example.com");
  });
});
