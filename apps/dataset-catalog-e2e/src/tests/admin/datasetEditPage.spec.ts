import { DatasetToBeCreated } from "@catalog-frontend/types";
import { expect, runTestAsAdmin } from "../../fixtures/basePage";
import {
  adminAuthFile,
  createDataset,
  uniqueString,
} from "../../utils/helpers";
import {
  mockDatasetSearch,
  RELATION_DATASETS,
  RELATION_SEARCH,
} from "../../utils/dataset-search";
import { accessRightPublic } from "@catalog-frontend/utils";
import EditPage from "../../page-object-model/datasetEditPage";
import DatasetDetailPage from "../../page-object-model/datasetDetailPage";
import DatasetEditPage from "../../page-object-model/datasetEditPage";

const createRandomDataset = async (playwright: any) => {
  // Create a request context with the admin storage state (includes next-auth cookie)
  const apiRequestContext = await playwright.request.newContext({
    storageState: adminAuthFile,
  });

  // Create a random dataset
  const dataset: DatasetToBeCreated = {
    title: {
      nb: uniqueString("title_nb"),
      nn: uniqueString("title_nn"),
      en: uniqueString("title_en"),
    },
    description: {
      nb: uniqueString("description_nb"),
      nn: uniqueString("description_nn"),
      en: uniqueString("description_en"),
    },
    accessRight: accessRightPublic.uri,
    applicableLegislation: [
      {
        title: {
          nb: "Personvernloven § 8",
          nn: "Personvernloven § 8",
          en: "Personvernloven § 8",
        },
        description: {
          nb: "Personvernloven § 8",
          nn: "Personvernloven § 8",
          en: "Personvernloven § 8",
        },
        references: ["https://lovdata.no/dokument/NL/lov/2018-06-15-25"],
      },
    ],
    approved: false,
    contactPoints: [
      {
        email: "test@example.com",
        phone: "+47 12 34 56 78",
        url: "https://example.com/contact",
      },
    ],
    distribution: [
      {
        title: {
          nb: uniqueString("title_dist_nb"),
          nn: uniqueString("title_dist_nn"),
          en: uniqueString("title_dist_en"),
        },
        description: {
          nb: uniqueString("description_dist_nb"),
          nn: uniqueString("description_dist_nn"),
          en: uniqueString("description_dist_en"),
        },
        accessURL: ["https://example.com/data"],
        license:
          "http://publications.europa.eu/resource/authority/licence/NLOD_2_0",
      },
    ],
    landingPage: ["https://example.com/dataset"],
    references: [],
    spatial: [],
    temporal: [],
  };

  const datasetId = await createDataset(apiRequestContext, dataset);
  return { id: datasetId, ...dataset };
};

runTestAsAdmin(
  "should allow editing dataset about section",
  async ({ page, datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const newTitle = {
      nb: uniqueString("new_title_nb"),
      nn: uniqueString("new_title_nn"),
      en: uniqueString("new_title_en"),
    };
    const newDescription = {
      nb: uniqueString("new_description_nb"),
      nn: uniqueString("new_description_nn"),
      en: uniqueString("new_description_en"),
    };

    // Navigate to dataset details and click edit
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    // Initialize edit page
    const editPage: EditPage = datasetsPage.editPage;
    await editPage.expectEditPageUrl(
      process.env.E2E_CATALOG_ID as string,
      dataset.id,
    );

    // Verify initial title and description
    await editPage.expectTitleField("Bokmål", dataset.title.nb as string);
    await editPage.expectDescriptionField(
      "Bokmål",
      dataset.description.nb as string,
    );

    // Change title and description
    await editPage.fillTitleField(newTitle, [], false);
    await editPage.fillDescriptionField(newDescription, [], false);

    // Fill in required fields
    await editPage.selectAccessRights("public");

    // Open a modal dialog (applicable legislation)
    await editPage.clickAddApplicableLegislation();

    // Fill in modal data
    const modalData = {
      title: {
        nb: uniqueString("applicable_legislation_nb"),
        nn: uniqueString("applicable_legislation_nn"),
        en: uniqueString("applicable_legislation_en"),
      },
      references: ["https://lovdata.no/dokument/NL/lov/test"],
    };

    await editPage.fillApplicableLegislationModal(
      "Legg til gjeldende lovgiving",
      modalData,
      ["Bokmål", "Nynorsk", "Engelsk"],
      false,
    );
    await editPage.waitForAutoSaveToComplete();

    // Don't close the modal, just refresh the page
    await page.reload();

    // Wait for restore dialog and click restore
    await editPage.expectRestoreDialog();
    await editPage.clickRestoreButton();

    // Verify the modal data was restored by checking if the applicable legislation was added
    await expect(page.getByText(modalData.title.nb)).toBeVisible();

    await editPage.setPublicationDate(new Date().toISOString());

    // Save changes
    await editPage.clickSaveButton();

    // Verify we're back on the details page
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await expect(page).toHaveURL(
      `/catalogs/${process.env.E2E_CATALOG_ID}/datasets/${dataset.id}`,
    );

    // Verify the changes were saved
    await detailPage.expectTitle(newTitle.nb);
    await detailPage.expectDescription(newDescription.nb);
    await detailPage.expectAccessRights("Allmenn tilgang");
    await detailPage.expectApplicableLegislation("applicable_legislation_nb");
    await detailPage.expectPublicationDate(
      new Date().toISOString().split("T")[0],
    );
  },
);

runTestAsAdmin(
  "should edit dataset theme section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    // Select EU data theme
    await editPage.selectEuDataTheme("Energi");

    // Select LOS theme
    await editPage.selectLosTheme("Energibruk");

    // Save changes
    await editPage.clickSaveButton();

    // Verify changes
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectEuDataTheme("Energi");
    await detailPage.expectLosTheme("Energibruk");
  },
);

runTestAsAdmin(
  "should edit dataset distribution section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    const distributionTitle = {
      nb: uniqueString("distribution_title_nb"),
      nn: uniqueString("distribution_title_nn"),
      en: uniqueString("distribution_title_en"),
    };
    const distributionDescription = {
      nb: uniqueString("distribution_description_nb"),
      nn: uniqueString("distribution_description_nn"),
      en: uniqueString("distribution_description_en"),
    };
    // Add distribution
    await editPage.clickAddDistribution();
    await editPage.fillDistributionForm({
      title: distributionTitle,
      description: distributionDescription,
      accessUrl: "https://example.com/access-url",
      license: "Norwegian Licence for Open Government Data (NLOD) 2.0",
      status: "ferdigstilt",
      reuserGuidelines: "https://example.com/reuser-guidelines",
      format: "CSV",
    });

    // Save changes
    await editPage.clickSaveButton();

    // Verify changes
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectDistributionTitle(distributionTitle.nb as string);
    await detailPage.expectDistributionDescription(
      distributionDescription.nb as string,
    );
    await detailPage.expectDistributionAccessUrl(
      "https://example.com/access-url",
    );
    await detailPage.expectDistributionLicense(
      "Norwegian Licence for Open Government Data (NLOD) 2.0",
    );
    await detailPage.expectDistributionStatus("ferdigstilt");
    await detailPage.expectDistributionReuserGuidelines(
      "https://example.com/reuser-guidelines",
    );
    await detailPage.expectDistributionFormat("CSV");
  },
);

runTestAsAdmin(
  "should edit dataset details section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    // Fill in details
    await editPage.addLandingPage("https://example.com/landing-page", false);
    await editPage.checkLanguage("Bokmål");
    await editPage.checkLanguage("Nynorsk");
    await editPage.checkLanguage("Engelsk");
    await editPage.selectCoverageArea("Norge");
    await editPage.addPeriod("01.01.2020", "01.12.2020");

    // Save changes
    await editPage.clickSaveButton();

    // Verify changes
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectLandingPage("https://example.com/landing-page");
    await detailPage.expectLanguages([
      "Norsk bokmål",
      "Norsk nynorsk",
      "Engelsk",
    ]);
    await detailPage.expectCoverageArea("Norge");
    await detailPage.expectPeriod("01.01.2020", "01.12.2020");
  },
);

runTestAsAdmin(
  "should accept temporal values with year and year-month precision",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await editPage.addPeriod("2023", "06.2024");
    await editPage.addPeriod("15.06.2024", "2025");

    await editPage.clickSaveButton();

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectPeriod("2023", "06.2024");
    await detailPage.expectPeriod("15.06.2024", "2025");
  },
);

runTestAsAdmin(
  "should reject invalid temporal input",
  async ({ datasetsPage, playwright, page }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await page.getByRole("button", { name: "Legg til tidsperiode" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Fra", { exact: true }).fill("32.01.2024");
    await dialog.getByLabel("Til", { exact: true }).fill("2023");

    const addButton = dialog.getByRole("button", { name: "Legg til" });
    await addButton.click();

    await expect(
      dialog.getByText(
        "Ugyldig datoformat. Bruk åååå, mm.åååå eller dd.mm.åååå.",
      ),
    ).toBeVisible();
  },
);

runTestAsAdmin(
  "should restrict temporal date input to digits, '.' and '/'",
  async ({ datasetsPage, playwright, page }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await page.getByRole("button", { name: "Legg til tidsperiode" }).click();
    const dialog = page.getByRole("dialog");
    const fromField = dialog.getByLabel("Fra", { exact: true });

    await fromField.pressSequentially("a1-2 3.4/5b");

    await expect(fromField).toHaveValue("123.4/5");
  },
);

runTestAsAdmin(
  "should expose a date picker button inside each temporal input",
  async ({ datasetsPage, playwright, page }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await page.getByRole("button", { name: "Legg til tidsperiode" }).click();
    const dialog = page.getByRole("dialog");

    // includeHidden: Digdir's Textfield wraps suffix in `<FieldAffix aria-hidden>`,
    // hiding the datepicker button from the ARIA tree. The button is still visible
    // and focusable for sighted/keyboard users.
    await expect(
      dialog.getByRole("button", {
        name: "Åpne datovelger",
        includeHidden: true,
      }),
    ).toHaveCount(2);
  },
);

runTestAsAdmin(
  "should edit dataset relations section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    const referenceTitle = {
      nb: uniqueString("reference_title_nb"),
      nn: uniqueString("reference_title_nn"),
      en: uniqueString("reference_title_en"),
    };

    // Add reference
    await editPage.clickAddRelation();
    await editPage.fillRelationForm({
      relationType: "Er en del av",
      datasets: ["Sammenslåing data.norge"],
    });

    await editPage.clickAddRelatedResource();
    await editPage.fillRelatedResourceForm({
      prefLabel: referenceTitle,
      uri: "https://example.com/related-reference",
    });

    // Save changes
    await editPage.clickSaveButton();

    // Verify changes
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectRelatedResourceTitle(referenceTitle.nb as string);
    await detailPage.expectRelatedResourceUri(
      "https://example.com/related-reference",
    );
    await detailPage.expectRelationTitle("Sammenslåing data.norge");
    await detailPage.expectRelationType("Er en del av");
  },
);

runTestAsAdmin(
  "should add several relations with the same relation type at once",
  async ({ page, datasetsPage, playwright }) => {
    await mockDatasetSearch(page);
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await editPage.clickAddRelation();
    await editPage.fillRelationForm({
      relationType: "Refererer",
      datasets: RELATION_DATASETS,
      search: RELATION_SEARCH,
    });

    for (const title of RELATION_DATASETS) {
      await editPage.expectRelationRow("Refererer", title);
    }

    await editPage.clickSaveButton();

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    for (const title of RELATION_DATASETS) {
      await detailPage.expectRelationRow("Refererer", title);
    }
  },
);

runTestAsAdmin(
  "should show an error when adding a relation that already exists",
  async ({ page, datasetsPage, playwright }) => {
    await mockDatasetSearch(page);
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;
    const [existing, other] = RELATION_DATASETS;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await editPage.clickAddRelation();
    await editPage.fillRelationForm({
      relationType: "Refererer",
      datasets: [existing],
      search: RELATION_SEARCH,
    });
    await editPage.expectRelationRow("Refererer", existing);

    await editPage.clickAddRelation();
    await editPage.selectRelationType("Refererer");
    await editPage.selectRelationDatasets([existing, other], RELATION_SEARCH);
    await editPage.expectRelationOptionAlreadyRelated(existing);
    await editPage.expectRelationError(
      `Relasjonen finnes allerede for: ${existing}.`,
    );

    await editPage.submitRelationForm();
    await expect(page.getByRole("dialog")).toBeVisible();
    await editPage.expectRelationRowCount(existing, 1);
    await editPage.expectRelationRowCount(other, 0);

    await editPage.selectRelationType("Er relatert til");
    await expect(page.getByText("Relasjonen finnes allerede for")).toBeHidden();
    await editPage.submitRelationForm();

    await editPage.expectRelationRowCount(existing, 2);
    await editPage.expectRelationRow("Er relatert til", other);
  },
);

runTestAsAdmin(
  "should only change the edited relation",
  async ({ page, datasetsPage, playwright }) => {
    await mockDatasetSearch(page);
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;
    const [first, second] = RELATION_DATASETS;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await editPage.clickAddRelation();
    await editPage.fillRelationForm({
      relationType: "Refererer",
      datasets: [first, second],
      search: RELATION_SEARCH,
    });

    await editPage.clickEditRelation(second);
    await editPage.selectRelationType("Er relatert til");
    await editPage.submitRelationUpdate();

    await editPage.expectRelationRow("Refererer", first);
    await editPage.expectRelationRow("Er relatert til", second);
  },
);

runTestAsAdmin(
  "should open an empty relation form after adding or dismissing",
  async ({ page, datasetsPage, playwright }) => {
    await mockDatasetSearch(page);
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;
    const [added, dismissed] = RELATION_DATASETS;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await editPage.clickAddRelation();
    await editPage.fillRelationForm({
      relationType: "Refererer",
      datasets: [added],
      search: RELATION_SEARCH,
    });
    await editPage.expectRelationRow("Refererer", added);

    await editPage.clickAddRelation();
    await editPage.expectRelationFormEmpty();

    for (const method of ["cancel", "close", "escape"] as const) {
      await editPage.selectRelationType("Refererer");
      await editPage.selectRelationDatasets([dismissed], RELATION_SEARCH);
      await editPage.dismissRelationForm(method);
      await editPage.expectRelationRowCount(dismissed, 0);

      await editPage.clickAddRelation();
      await editPage.expectRelationFormEmpty();
    }
  },
);

runTestAsAdmin(
  "should edit dataset concept section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    const keywords = {
      nb: [uniqueString("keywords_nb"), uniqueString("keywords_nb")],
      nn: [uniqueString("keywords_nn"), uniqueString("keywords_nn")],
      en: [uniqueString("keywords_en"), uniqueString("keywords_en")],
    };

    // Add concept
    await editPage.selectConcept("barnetillegg");
    await editPage.selectConcept("basispensjon");
    await editPage.fillKeywords(keywords);

    // Save changes
    await editPage.clickSaveButton();

    // Verify changes
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectConceptTitle("barnetillegg");
    await detailPage.expectConceptTitle("basispensjon");
    await detailPage.expectKeywords(keywords.nb);
  },
);

runTestAsAdmin(
  "should edit dataset information model section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    const otherSourceTitle = {
      nb: uniqueString("im_title_nb"),
      nn: uniqueString("im_title_nn"),
      en: uniqueString("im_title_en"),
    };
    const otherSourceUri = "https://example.com/information-model";

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    await editPage.selectInformationModelFromFdk(
      "ModellDCAT",
      /Informasjonsmodell for ModellDCAT-AP-NO/i,
    );
    await editPage.selectInformationModelFromFdk(
      "Liland",
      /Liland.*lotterigevinster/i,
    );
    await editPage.addInformationModelFromOtherSources(
      {
        uri: otherSourceUri,
        prefLabel: otherSourceTitle,
      },
      ["Bokmål", "Nynorsk", "Engelsk"],
      false,
    );

    await editPage.clickSaveButton();

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectInformationModelTitle(
      "Informasjonsmodell for ModellDCAT-AP-NO",
    );
    await detailPage.expectInformationModelTitle(
      "Liland's store modell for lotterigevinster",
    );
    await detailPage.expectRelatedResourceTitle(otherSourceTitle.nb as string);
    await detailPage.expectRelatedResourceUri(otherSourceUri);
  },
);

runTestAsAdmin(
  "should edit dataset contact point section",
  async ({ datasetsPage, playwright }) => {
    const dataset = await createRandomDataset(playwright);
    const detailPage: DatasetDetailPage = datasetsPage.detailPage;
    const editPage: DatasetEditPage = datasetsPage.editPage;

    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.clickEditButton();

    const newEmail = `${uniqueString("new_email")}@example.com`;

    // Add contact point
    await editPage.fillContactPointForm({
      email: newEmail,
      phone: "+358 12 34 56 78",
      url: "https://example.com/new-contact",
    });

    // Save changes
    await editPage.clickSaveButton();

    // Verify changes
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, dataset.id);
    await detailPage.expectContactPointEmail(newEmail);
    await detailPage.expectContactPointPhone("+358 12 34 56 78");
    await detailPage.expectContactPointUrl("https://example.com/new-contact");
  },
);

runTestAsAdmin(
  "empty submit check prevents save when only whitespace added",
  async ({ page, datasetsPage, playwright }) => {
    const apiRequestContext = await playwright.request.newContext({
      storageState: adminAuthFile,
    });

    // Create a dataset via API with structure matching form expectations
    const dataset: DatasetToBeCreated = {
      title: { nb: "Test whitespace", nn: "", en: "" },
      description: { nb: "Test description" },
      accessRight: accessRightPublic.uri,
      approved: false,
      landingPage: [],
      applicableLegislation: [],
      euDataTheme: [],
      losTheme: [],
      contactPoints: [],
    };

    const datasetId = await createDataset(apiRequestContext, dataset);

    // Navigate to edit page
    const detailPage = datasetsPage.detailPage;
    await detailPage.goto(process.env.E2E_CATALOG_ID as string, datasetId);
    await detailPage.clickEditButton();

    // Wait for form to be ready
    await expect(page.getByRole("button", { name: "Lagre" })).toBeVisible();

    // Add trailing whitespace to title
    const titleField = page
      .getByRole("group", { name: "Tittel Hjelp til utfylling Må fylles ut" })
      .getByLabel("Bokmål");
    await titleField.fill("Test whitespace ");

    // Click save button
    await page.getByRole("button", { name: "Lagre" }).click();

    // Wait for network to settle - if empty submit check works, no request is made
    await page.waitForLoadState("networkidle");

    // Verify NO snackbar appears (empty submit check should prevent save)
    await expect(page.getByText("Endringene ble lagret.")).not.toBeVisible();
    await expect(page.getByText("Lagring feilet")).not.toBeVisible();
  },
);
