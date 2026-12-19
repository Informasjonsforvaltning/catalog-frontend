import { test, expect } from "../../fixtures/basePage";
import { adminAuthFile, getCatalogId } from "../../utils/helpers";
import {
  getRandomInformationModel,
  testTitle,
} from "../../utils/informationModel";

test.use({ storageState: adminAuthFile });

test.describe("information-model-catalog: history and activity log", () => {
  test("should list the changes to an information model", async ({
    page,
    createdModels,
    informationModelsPage,
    informationModelEditPage,
    informationModelDetailPage,
    activityLogPage,
  }) => {
    const catalogId = getCatalogId();
    const { id } = await createdModels.create(getRandomInformationModel());
    const newTitle = testTitle("history_nb");

    await informationModelEditPage.goto(catalogId, id);
    await informationModelEditPage.replaceTitle({ nb: newTitle });
    await informationModelEditPage.save();
    await informationModelEditPage.expectSaved();

    await informationModelDetailPage.goto(catalogId, id);
    await informationModelDetailPage.openHistory();
    // Registering the model, then changing its title
    await informationModelDetailPage.expectHistoryEntryCount(2);
    await informationModelDetailPage.expectNewestChangeToContain(
      "/content/title/nb",
    );

    await informationModelsPage.goto(catalogId);
    await activityLogPage.openFromTab(catalogId);
    await activityLogPage.expectChangeTo(newTitle);
    await activityLogPage.openChangeTo(newTitle);
    await expect(page).toHaveURL(
      `/catalogs/${catalogId}/information-models/${id}`,
    );
  });
});
