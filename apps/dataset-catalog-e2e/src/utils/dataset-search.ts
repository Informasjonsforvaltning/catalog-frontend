import { Page } from "@playwright/test";

export const RELATION_SEARCH = "E2E relasjon";
export const RELATION_DATASETS = [
  "E2E relasjon - Arrangementer",
  "E2E relasjon - Reserveringer",
  "E2E relasjon - Ressursoversikt",
];

const datasets = RELATION_DATASETS.map((title, index) => ({
  id: `e2e-relation-${index}`,
  uri: `https://example.com/datasets/e2e-relation-${index}`,
  title: { nb: title },
  searchType: "DATASET",
}));

export const mockDatasetSearch = async (page: Page) => {
  await page.route(/\/suggestions\/datasets\?/, async (route) => {
    const query = new URL(route.request().url()).searchParams.get("q") ?? "";
    await route.fulfill({
      json: {
        suggestions: datasets.filter(({ title }) =>
          title.nb.toLowerCase().includes(query.toLowerCase()),
        ),
      },
    });
  });

  await page.route(/\/search\/datasets$/, async (route) => {
    const uris: string[] =
      route.request().postDataJSON()?.filters?.uri?.value ?? [];
    await route.fulfill({
      json: { hits: datasets.filter(({ uri }) => uris.includes(uri)) },
    });
  });
};
