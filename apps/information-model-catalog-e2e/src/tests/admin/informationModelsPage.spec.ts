import { test, expect } from "../../fixtures/basePage";
import { adminAuthFile, getCatalogId } from "../../utils/helpers";
import {
  getRandomInformationModel,
  testTitle,
} from "../../utils/informationModel";

test.use({ storageState: adminAuthFile });

const developmentStatus = {
  uri: "http://publications.europa.eu/resource/authority/product-status/DEVELOPMENT",
  label: "under utvikling",
};

/**
 * A model titled `${word} ${suffix}` in every language, so one search for
 * `word` finds only this test's models, whichever language the index sorts by.
 */
const modelTitled = (word: string, suffix: string) => {
  const title = `${word} ${suffix}`;
  return {
    ...getRandomInformationModel(),
    title: { nb: title, nn: title, en: title },
  };
};

test.describe("information-model-catalog: information models page", () => {
  test("should find an information model by title and open it", async ({
    page,
    createdModels,
    informationModelsPage,
    informationModelDetailPage,
  }) => {
    const target = getRandomInformationModel();
    const other = getRandomInformationModel();
    const { id } = await createdModels.create(target);
    await createdModels.create(other);
    const targetTitle = target.title.nb;

    await informationModelsPage.goto(getCatalogId());
    await informationModelsPage.checkAccessibility();
    await informationModelsPage.search(targetTitle);

    await informationModelsPage.expectEventually(() =>
      informationModelsPage.expectInformationModelVisible(targetTitle),
    );
    await informationModelsPage.expectInformationModelNotVisible(
      other.title.nb,
    );
    await informationModelsPage.expectCardToContainText(
      targetTitle,
      target.description.nb,
    );
    await informationModelsPage.expectCardToContainText(
      targetTitle,
      "Ikke publisert",
    );

    await informationModelsPage.openInformationModel(targetTitle);

    await expect(page).toHaveURL(
      `/catalogs/${getCatalogId()}/information-models/${id}`,
    );
    await informationModelDetailPage.expectTitle(targetTitle);
    await informationModelDetailPage.expectInformationModelId(id);
  });

  test("should narrow the hits by status and publication state", async ({
    createdModels,
    informationModelsPage,
  }) => {
    const word = testTitle("filter");
    const inDevelopment = {
      ...modelTitled(word, "med status"),
      status: developmentStatus.uri,
    };
    const withoutStatus = modelTitled(word, "uten status");
    await createdModels.create(inDevelopment);
    await createdModels.create(withoutStatus);

    await informationModelsPage.goto(getCatalogId());
    await informationModelsPage.search(word);
    await informationModelsPage.expectEventually(async () => {
      await informationModelsPage.expectInformationModelVisible(
        inDevelopment.title.nb,
      );
      await informationModelsPage.expectInformationModelVisible(
        withoutStatus.title.nb,
      );
    });

    await informationModelsPage.expandStatusFilter();
    await informationModelsPage.filterStatus(developmentStatus.label);
    await informationModelsPage.expectInformationModelVisible(
      inDevelopment.title.nb,
    );
    await informationModelsPage.expectInformationModelNotVisible(
      withoutStatus.title.nb,
    );

    // Both models are unpublished.
    await informationModelsPage.expandPublishedFilter();
    await informationModelsPage.filterNotPublished();
    await informationModelsPage.expectInformationModelVisible(
      inDevelopment.title.nb,
    );
    await informationModelsPage.clearPublishedFilter();
    await informationModelsPage.filterPublished();
    await informationModelsPage.expectInformationModelNotVisible(
      inDevelopment.title.nb,
    );
    await informationModelsPage.expectInformationModelNotVisible(
      withoutStatus.title.nb,
    );
  });

  test("should sort the hits by title", async ({
    createdModels,
    informationModelsPage,
  }) => {
    const word = testTitle("sort");
    const first = modelTitled(word, "a");
    const second = modelTitled(word, "b");
    // Created in reverse, so the default (last changed first) differs from A–Å.
    await createdModels.create(second);
    await createdModels.create(first);

    await informationModelsPage.goto(getCatalogId());
    await informationModelsPage.search(word);
    await informationModelsPage.selectSort("Tittel A-Å");
    await informationModelsPage.expectEventually(() =>
      informationModelsPage.expectTitlesInOrder([
        first.title.nb,
        second.title.nb,
      ]),
    );

    await informationModelsPage.selectSort("Tittel Å-A");
    await informationModelsPage.expectTitlesInOrder([
      second.title.nb,
      first.title.nb,
    ]);
  });
});
