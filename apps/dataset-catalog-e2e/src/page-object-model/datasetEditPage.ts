import { expect, Page, BrowserContext, Locator } from "@playwright/test";
import type AxeBuilder from "@axe-core/playwright";
import {
  ApplicableLegislation,
  Concept,
  LocalizedStrings,
  RelationSubtypeEnum,
  RelationTypeEnum,
  UnionRelation,
  UriWithLabel,
} from "@catalog-frontend/types";
import {
  clearCombobox,
  getParentLocator,
  relationToSourceText,
} from "../utils/helpers";

export default class DatasetEditPage {
  url: string;
  public page: Page;
  protected context: BrowserContext;
  protected accessibilityBuilder: AxeBuilder;

  constructor(
    page: Page,
    context: BrowserContext,
    accessibilityBuilder: AxeBuilder,
  ) {
    this.url = `/catalogs/${process.env.E2E_CATALOG_ID}/datasets`;
    this.page = page;
    this.context = context;
    this.accessibilityBuilder = accessibilityBuilder;
  }

  // Locators
  pageTitleLocator = () => this.page.getByRole("heading", { name: "" });
  pageDescriptionLocator = () => this.page.getByText("");

  async fillLanguageField(
    field: LocalizedStrings | undefined,
    group: string,
    open: string[],
    clear: boolean,
    parent?: Locator,
  ) {
    console.log(
      `[fillLanguageField] group: ${group}, open: ${JSON.stringify(open)}, clear: ${clear}`,
    );
    await (parent ?? this.page)
      .getByRole("group", { name: group })
      .first()
      .waitFor({ state: "visible" });

    if (clear) {
      console.log(
        `[fillLanguageField] Clearing existing values for group: ${group}`,
      );
      const removeBtn = (parent ?? this.page)
        .getByRole("group", { name: group })
        .getByRole("button", { name: "Slett" });
      while ((await removeBtn.count()) > 0) {
        const firstBtn = removeBtn.first();
        await firstBtn.waitFor({ state: "visible", timeout: 5000 });
        await firstBtn.click();
      }
    }

    if (open) {
      for (const lang of open) {
        console.log(
          `[fillLanguageField] Opening language: ${lang} in group: ${group}`,
        );
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByRole("button", { name: lang })
          .click();
      }
    }

    if (
      Array.isArray(field?.nb) ||
      Array.isArray(field?.nn) ||
      Array.isArray(field?.en)
    ) {
      for (let i = 0; i < (field?.nb?.length ?? 0); i++) {
        console.log(
          `[fillLanguageField] Filling Bokmål [${i}]: ${field.nb?.[i]}`,
        );
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByLabel("Bokmål")
          .fill(field.nb?.[i] ?? "");
        await this.page.keyboard.press("Enter");
      }

      for (let i = 0; i < (field?.nn?.length ?? 0); i++) {
        console.log(
          `[fillLanguageField] Filling Nynorsk [${i}]: ${field.nn?.[i]}`,
        );
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByLabel("Nynorsk")
          .fill(field.nn?.[i] as string);
        await this.page.keyboard.press("Enter");
      }

      for (let i = 0; i < (field?.en?.length ?? 0); i++) {
        console.log(
          `[fillLanguageField] Filling Engelsk [${i}]: ${field.en?.[i]}`,
        );
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByLabel("Engelsk")
          .fill(field.en?.[i] as string);
        await this.page.keyboard.press("Enter");
      }
    } else {
      if (field?.nb) {
        console.log(`[fillLanguageField] Filling Bokmål: ${field.nb}`);
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByLabel("Bokmål")
          .fill(field.nb);
      }
      if (field?.nn) {
        console.log(`[fillLanguageField] Filling Nynorsk: ${field.nn}`);
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByLabel("Nynorsk")
          .fill(field.nn);
      }
      if (field?.en) {
        console.log(`[fillLanguageField] Filling Engelsk: ${field.en}`);
        await (parent ?? this.page)
          .getByRole("group", { name: group })
          .getByLabel("Engelsk")
          .fill(field.en);
      }
    }
  }

  async addRelation(search: string, item: string, relation: UnionRelation) {
    await this.page.getByRole("button", { name: "Legg til relasjon" }).click();
    if (relation.internal) {
      await this.page.getByText("Virksomhetens eget begrep").click();
    } else {
      await this.page.getByText("Publisert begrep på data.norge.no").click();
    }

    const relatedGroup = this.page.getByRole("group", {
      name: "Relatert begrep",
    });
    await relatedGroup.getByRole("combobox").click();
    await relatedGroup.getByLabel("Søk begrep").fill(search);
    const resultOption = this.page.getByLabel(item).first();
    await resultOption.waitFor({ state: "visible", timeout: 5000 });
    await resultOption.click();

    await this.page.getByLabel("RelasjonMå fylles ut").click();
    if (relation.relasjon === RelationTypeEnum.ASSOSIATIV) {
      await this.page.getByLabel("Assosiativ").click();
      await this.fillLanguageField(
        relation.beskrivelse,
        "Relasjonsrolle",
        ["Bokmål", "Nynorsk", "Engelsk"],
        false,
      );
    } else if (relation.relasjon === RelationTypeEnum.GENERISK) {
      await this.page.getByLabel("Generisk").click();
      await this.page.getByLabel("Nivå").click();
      if (relation.relasjonsType === RelationSubtypeEnum.OVERORDNET) {
        await this.page.getByLabel("Overordnet").click();
      } else if (relation.relasjonsType === RelationSubtypeEnum.UNDERORDNET) {
        await this.page.getByLabel("Underordnet").click();
      }
      await this.fillLanguageField(
        relation.inndelingskriterium,
        "Inndelingskriterium",
        ["Bokmål", "Nynorsk", "Engelsk"],
        false,
      );
    } else if (relation.relasjon === RelationTypeEnum.PARTITIV) {
      await this.page.getByLabel("Partitiv").click();
      await this.page.getByLabel("Nivå").click();
      if (relation.relasjonsType === RelationSubtypeEnum.ER_DEL_AV) {
        await this.page.getByLabel("Er del av").click();
      } else if (relation.relasjonsType === RelationSubtypeEnum.OMFATTER) {
        await this.page.getByLabel("Omfatter").click();
      }
      await this.fillLanguageField(
        relation.inndelingskriterium,
        "Inndelingskriterium",
        ["Bokmål", "Nynorsk", "Engelsk"],
        false,
      );
    } else if (relation.relasjon === RelationTypeEnum.SE_OGSÅ) {
      await this.page.getByLabel("Se også").click();
    } else if (relation.relasjon === RelationTypeEnum.ERSTATTES_AV) {
      await this.page.getByLabel("Erstattes av").click();
    }
    await this.page
      .getByRole("dialog")
      .getByRole("button", { name: "Legg til relasjon" })
      .click();
    await this.page
      .getByRole("dialog")
      .getByRole("button", { name: "Legg til relasjon" })
      .waitFor({ state: "hidden" });
  }

  async clearFields(fields: any) {
    const removeBtn = this.page.getByRole("button", { name: "Slett" });
    while ((await removeBtn.count()) > 0) {
      const firstBtn = removeBtn.first();
      await firstBtn.waitFor({ state: "visible", timeout: 5000 });
      await firstBtn.click();
    }

    const clearBtn = this.page.getByRole("button", { name: "Fjern alt" });
    while ((await clearBtn.count()) > 0) {
      const firstClear = clearBtn.first();
      await firstClear.waitFor({ state: "visible", timeout: 5000 });
      await firstClear.click();
    }

    // The table is replaced with a skeleton when loading, so wait for the table to be visible
    const relTable = getParentLocator(
      this.page.getByRole("cell", { name: "Relasjon" }),
      3,
    );
    while (
      (await relTable.getByRole("row").count()) === 0 ||
      (await relTable.getByRole("row").count()) > 1
    ) {
      if ((await relTable.getByRole("row").count()) > 1) {
        await relTable
          .getByRole("row")
          .last()
          .getByRole("button", { name: "Slett" })
          .click();
      } else {
        await relTable
          .getByRole("row")
          .first()
          .waitFor({ state: "visible", timeout: 5000 });
      }
    }

    await this.page
      .getByRole("group", { name: "Begrepsstatus" })
      .locator(
        'input[type="radio"][value="http://publications.europa.eu/resource/authority/concept-status/DRAFT"]',
      )
      .click();

    await this.page.getByLabel("Major").fill("0");
    await this.page.getByLabel("Minor").fill("1");
    await this.page.getByLabel("Patch").fill("0");

    await this.page.getByLabel("Gyldig fra og med").clear();
    await this.page.getByLabel("Gyldig til og med").clear();
    await this.page.getByRole("checkbox", { name: "E-post" }).uncheck();
    await this.page.getByRole("checkbox", { name: "Telefonnummer" }).uncheck();

    await this.page.getByRole("textbox", { name: "Forkortelse" }).clear();
    await clearCombobox(this.page, "Hvem skal begrepet tildeles?");

    for (const field of fields.internal) {
      if (field.type === "text_long" || field.type === "text_short") {
        console.log(
          `[EDIT PAGE] Clearing internal field (text): ${field.label.nb}`,
        );
        await this.page
          .getByRole("textbox", { name: field.label.nb as string })
          .clear();
      } else if (field.type === "boolean") {
        console.log(
          `[EDIT PAGE] Clearing internal field (boolean): ${field.label.nb}`,
        );
        const checkbox = this.page
          .getByRole("group", { name: field.label.nb as string })
          .getByRole("checkbox");
        if (await checkbox.isChecked()) {
          checkbox.uncheck();
        }
      } else if (field.type === "code_list") {
        await clearCombobox(this.page, field.label.nb as string);
      }
    }
  }

  // Helpers
  async fillFormAndSave(concept: Concept, clearBeforeFill = false) {
    console.log("[EDIT PAGE] Filling anbefaltTerm...");
    await this.fillLanguageField(
      concept.anbefaltTerm?.navn,
      "Anbefalt term Hjelp til utfylling",
      ["Engelsk"],
      clearBeforeFill,
    );
    console.log("[EDIT PAGE] Filling tillattTerm...");
    await this.fillLanguageField(
      concept.tillattTerm,
      "Tillatt term Hjelp til utfylling",
      ["Bokmål", "Nynorsk", "Engelsk"],
      clearBeforeFill,
    );
    console.log("[EDIT PAGE] Filling frarådetTerm...");
    await this.fillLanguageField(
      concept.frarådetTerm,
      "Frarådet term Hjelp til utfylling",
      ["Bokmål", "Nynorsk", "Engelsk"],
      clearBeforeFill,
    );

    // Add definition without target group
    console.log("[EDIT PAGE] Adding definition without target group...");
    await this.page.getByRole("button", { name: "Uten målgruppe" }).click();
    await this.fillLanguageField(
      concept.definisjon?.tekst,
      "Definisjon Hjelp til utfylling",
      ["Bokmål", "Nynorsk", "Engelsk"],
      clearBeforeFill,
    );
    console.log(
      "[EDIT PAGE] Selecting forholdTilKilde:",
      concept.definisjon?.kildebeskrivelse?.forholdTilKilde,
    );
    await this.page
      .getByRole("group", { name: "Forhold til kilde" })
      .getByLabel(
        relationToSourceText(
          concept.definisjon?.kildebeskrivelse?.forholdTilKilde,
        ) as string,
      )
      .click();
    if (
      concept.definisjon?.kildebeskrivelse?.forholdTilKilde !== "egendefinert"
    ) {
      console.log("[EDIT PAGE] Adding kildebeskrivelse...");
      await this.page.getByRole("button", { name: "Legg til kilde" }).click();
      await this.page
        .getByRole("textbox", { name: "Kildebeskrivelse" })
        .fill("Kilde");
    }

    console.log('[EDIT PAGE] Clicking "Legg til definisjon"...');
    await this.page
      .getByRole("button", { name: "Legg til definisjon" })
      .click();

    // Add remark
    console.log("[EDIT PAGE] Filling merknad...");
    await this.fillLanguageField(
      concept.merknad,
      "Merknad Anbefalt",
      ["Bokmål", "Nynorsk", "Engelsk"],
      clearBeforeFill,
    );

    // Example
    console.log("[EDIT PAGE] Filling eksempel...");
    await this.fillLanguageField(
      concept.eksempel,
      "Eksempel",
      ["Bokmål", "Nynorsk", "Engelsk"],
      clearBeforeFill,
    );

    // Select subject
    console.log("[EDIT PAGE] Selecting Fagområde...");
    await this.page
      .getByLabel("Fagområde (velg fra liste)")
      .click({ clickCount: 2 });
    await this.page.getByLabel("Sprekkmunk").click();

    // Application
    console.log("[EDIT PAGE] Filling omfang...");
    await this.page.getByLabel("Beskrivelse").click();
    await this.page.getByLabel("Beskrivelse").fill(concept.omfang?.tekst ?? "");
    await this.page
      .getByLabel("Lenke til referanse")
      .fill(concept.omfang?.uri ?? "");

    console.log("[EDIT PAGE] Selecting assigned user...");
    await this.page
      .getByRole("combobox", { name: "Hvem skal begrepet tildeles?" })
      .click();
    await this.page.getByLabel("Avery Quokka").click();

    console.log("[EDIT PAGE] Filling abbreviatedLabel...");
    await this.page
      .getByRole("textbox", { name: "Forkortelse" })
      .fill(concept.abbreviatedLabel as string);
    for (let i = 0; i < (concept.merkelapp?.length ?? 0); i++) {
      console.log(`[EDIT PAGE] Adding merkelapp: ${concept.merkelapp?.[i]}`);
      await this.page
        .getByLabel("Merkelapp")
        .fill(concept.merkelapp?.[i] as string);
      await this.page.keyboard.press("Enter");
    }

    // Status
    console.log("[EDIT PAGE] Selecting statusURI:", concept.statusURI);
    await this.page
      .getByRole("group", { name: "Begrepsstatus" })
      .locator(`input[type="radio"][value="${concept.statusURI}"]`)
      .click();

    // Version
    console.log("[EDIT PAGE] Filling version:", concept.versjonsnr);
    await this.page.getByLabel("Major").fill(`${concept.versjonsnr?.major}`);
    await this.page.getByLabel("Minor").fill(`${concept.versjonsnr?.minor}`);
    await this.page.getByLabel("Patch").fill(`${concept.versjonsnr?.patch}`);

    if (concept.gyldigFom) {
      console.log("[EDIT PAGE] Filling gyldigFom:", concept.gyldigFom);
      await this.page.getByLabel("Gyldig fra og med").fill(concept.gyldigFom);
    }
    if (concept.gyldigTom) {
      console.log("[EDIT PAGE] Filling gyldigTom:", concept.gyldigTom);
      await this.page.getByLabel("Gyldig til og med").fill(concept.gyldigTom);
    }

    if (concept.kontaktpunkt?.harEpost) {
      console.log(
        "[EDIT PAGE] Filling kontaktpunkt.harEpost:",
        concept.kontaktpunkt.harEpost,
      );
      await this.page.getByRole("checkbox", { name: "E-postadresse" }).check();
      await this.page
        .getByRole("textbox", { name: "E-postadresse" })
        .fill(concept.kontaktpunkt.harEpost);
    }

    if (concept.kontaktpunkt?.harTelefon) {
      console.log(
        "[EDIT PAGE] Filling kontaktpunkt.harTelefon:",
        concept.kontaktpunkt.harTelefon,
      );
      await this.page.getByRole("checkbox", { name: "Telefonnummer" }).check();
      await this.page
        .getByRole("textbox", { name: "Telefonnummer" })
        .fill(concept.kontaktpunkt.harTelefon);
    }

    // Save concept
    console.log("[EDIT PAGE] Closing Nextjs portal issues if open...");
    await this.page
      .getByRole("button", { name: "Collapse issues badge" })
      .click();
    console.log('[EDIT PAGE] Clicking "Lagre"...');
    await this.page.getByRole("button", { name: "Lagre" }).click();
    console.log("[EDIT PAGE] Waiting for confirmation message...");
    await this.page
      .getByText("Endringene ble lagret.")
      .waitFor({ state: "visible" });
    console.log("[EDIT PAGE] Form filled and saved successfully.");
  }

  public async goto(id?: string) {
    await this.page.goto(id ? `${this.url}/${id}/edit` : `${this.url}/new`);
  }

  public async checkAccessibility() {
    if (!this.accessibilityBuilder) {
      return;
    }
    const result = await this.accessibilityBuilder
      .disableRules("svg-img-alt")
      .analyze();
    expect.soft(result.violations).toEqual([]);
  }

  public async checkPageTitleText() {
    await expect(this.pageTitleLocator()).toHaveText("");
  }

  public async checkPageDescriptionText() {
    await expect(this.pageDescriptionLocator()).toHaveText("");
  }

  public async checkIfNoConceptsExist() {
    const items = (await this.page.getByRole("link").all()).filter(
      async (link) => {
        (await link.getAttribute("href"))?.startsWith(this.url);
      },
    );

    expect(items.length).toBe(0);
  }

  public async expectMenu() {
    await expect(
      this.page.getByRole("heading", { name: "Innhold i skjema" }),
    ).toBeVisible({ timeout: 20000 });
    await expect(this.page.getByRole("list").getByText("Term *")).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Definisjon *"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Merknad"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Fagområde"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Eksempel"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Verdiområde"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Relasjoner"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Interne opplysninger"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Begrepsstatus"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Versjon"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Gyldighetsperiode"),
    ).toBeVisible();
    await expect(
      this.page.getByRole("list").getByText("Kontaktinformasjon *"),
    ).toBeVisible();
  }

  async expectEditPageUrl(catalogId: string, datasetId: string) {
    await this.page.waitForURL(
      `/catalogs/${catalogId}/datasets/${datasetId}/edit`,
    );
  }

  // Title field
  async expectTitleField(language: string, expectedValue: string) {
    const group = this.page.getByRole("group", {
      name: "Tittel Hjelp til utfylling Må fylles ut",
    });
    await group.waitFor({ state: "visible", timeout: 10000 });
    const titleField = group.getByLabel(language);
    await expect(titleField).toBeVisible({ timeout: 10000 });
    await expect(titleField).toHaveValue(expectedValue);
  }

  async fillTitleField(
    value: LocalizedStrings,
    open: string[],
    clear: boolean,
  ) {
    await this.fillLanguageField(
      value,
      "Tittel Hjelp til utfylling Må fylles ut",
      open,
      clear,
    );
  }

  // Description field
  async expectDescriptionField(language: string, expectedValue: string) {
    const group = this.page.getByRole("group", {
      name: "Beskrivelse Hjelp til utfylling Må fylles ut",
    });
    await group.waitFor({ state: "visible", timeout: 10000 });
    const descriptionField = group.getByLabel(language);
    await expect(descriptionField).toBeVisible({ timeout: 10000 });
    await expect(descriptionField).toHaveValue(expectedValue);
  }

  async fillDescriptionField(
    value: LocalizedStrings,
    open: string[],
    clear: boolean,
  ) {
    await this.fillLanguageField(
      value,
      "Beskrivelse Hjelp til utfylling Må fylles ut",
      open,
      clear,
    );
  }

  // Access rights
  async selectAccessRights(
    option: "none" | "public" | "restricted" | "non-public",
  ) {
    const accessRightsGroup = this.page.getByRole("group", {
      name: "Tilgangsnivå Hjelp til utfylling Anbefalt",
    });
    const options = {
      none: "Ingen tilgangsrettighet valgt",
      public: "Allmenn tilgang",
      restricted: "Betinget tilgang",
      "non-public": "Ikke-allmenn tilgang",
    };
    const radio = accessRightsGroup.getByLabel(options[option], {
      exact: true,
    });
    await expect(radio).toBeVisible();
    await radio.check();
    await expect(radio).toBeChecked();
  }

  // Applicable legislation
  async clickAddApplicableLegislation() {
    await this.page
      .getByRole("button", { name: "Legg til gjeldende lovgiving" })
      .click();
  }

  async fillUrlWithLabelModal(
    name: string,
    value: UriWithLabel,
    open: string[],
    clear: boolean,
  ) {
    const dialog = this.page.getByRole("dialog");
    await this.fillLanguageField(
      value.prefLabel,
      "Tittel",
      open,
      clear,
      dialog,
    );
    await dialog.getByLabel("Lenke").fill(value.uri as string);
    await dialog.getByRole("button", { name: "Legg til" }).click();
  }
  async fillApplicableLegislationModal(
    name: string,
    value: ApplicableLegislation,
    open: string[],
    clear: boolean,
  ) {
    const dialog = this.page.getByRole("dialog");
    await this.fillLanguageField(value.title, "Tittel", open, clear, dialog);
    await this.fillLanguageField(
      value.description,
      "Beskrivelse",
      open,
      clear,
      dialog,
    );
    await dialog.getByRole("button", { name: "Legg til referanse" }).click();
    value?.references?.length
      ? await dialog
          .getByLabel("Referanse")
          .fill(value?.references[0] as string)
      : undefined;
    await dialog
      .getByRole("button", { name: "Legg til gjeldende lovgiving" })
      .click();
  }

  // Publication date
  async expectPublicationDateField() {
    const dateField = this.page.getByLabel("Utgivelsesdato");
    await expect(dateField).toBeVisible();
    return dateField;
  }

  async setPublicationDate(date: string) {
    const dateField = await this.expectPublicationDateField();
    // Convert ISO string to YYYY-MM-DD format
    const formattedDate = new Date(date).toISOString().split("T")[0];
    await dateField.fill(formattedDate);
  }

  // Help buttons
  async expectHelpButtons() {
    const helpButtons = this.page.getByRole("button", {
      name: "Hjelp til utfylling",
    });
    await expect(helpButtons).toHaveCount(7); // Title, Description, Access, Legal Basis, Processing Basis, Delivery Basis, Publication Date
  }

  // Field indicators
  async expectFieldIndicators() {
    const requiredTags = this.page.getByText("Må fylles ut");
    await expect(requiredTags).toHaveCount(2); // Title and Description are required

    const recommendedTags = this.page.getByText("Anbefalt");
    await expect(recommendedTags).toHaveCount(5); // Access, Legal Basis, Processing Basis, Delivery Basis, Publication Date are recommended
  }

  // Save button
  async clickSaveButton(success: boolean = true) {
    const collapseButton = this.page.getByRole("button", {
      name: "Collapse issues badge",
    });
    if (await collapseButton.isVisible()) {
      await collapseButton.click();
    }
    await this.page.getByRole("button", { name: "Lagre" }).click();
    if (success) {
      await this.page
        .getByText("Endringene ble lagret.")
        .waitFor({ state: "visible" });
    }
  }

  // "Ignorer påkrevde felt" is checked by default, which makes the form
  // validate against the lenient draft schema. Uncheck it to apply the full
  // schema (description length, EU theme, contact point etc.)
  async setIgnoreRequired(ignore: boolean) {
    const checkbox = this.page.getByRole("checkbox", {
      name: "Ignorer påkrevde felt",
    });
    if (ignore) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  // Distribution modal, targeted so it does not depend on the maximal
  // fillDistributionForm helper
  distributionDialog() {
    return this.page.getByRole("dialog");
  }

  // "Tilgangslenke" rather than "Lenke": the latter is a substring of
  // "Nedlastingslenke" and "Lenke til dokumentasjon" and turns ambiguous as
  // soon as one of those rows is added
  async fillDistributionAccessUrl(url: string) {
    await this.distributionDialog().getByLabel("Tilgangslenke").fill(url);
  }

  // Not exact: AddButton renders an icon alongside the text. The names used are
  // unique on their own.
  async expandDistributionField(addButtonName: string) {
    await this.distributionDialog()
      .getByRole("button", { name: addButtonName })
      .click();
  }

  // exact is required: every collapsed field's toggle is also named "Legg til ..."
  async submitDistributionModal() {
    await this.distributionDialog()
      .getByRole("button", { name: "Legg til", exact: true })
      .click();
  }

  // Cancel button
  async clickCancelButton() {
    await this.page.getByRole("button", { name: "Avbryt" }).click();
  }

  // Theme section
  async selectEuDataTheme(theme: string) {
    const themeField = this.page.getByRole("combobox", {
      name: "Datatema",
    });
    await themeField.click();
    await this.page.getByRole("option", { name: theme, exact: true }).click();
    await this.page.waitForTimeout(100);
    await this.page.keyboard.press("Escape");
  }

  async selectLosTheme(theme: string) {
    const themeField = this.page.getByRole("combobox", {
      name: "LOS-tema",
    });
    await themeField.click();
    await this.page.getByRole("option", { name: theme, exact: true }).click();
    await this.page.waitForTimeout(100);
    await this.page.keyboard.press("Escape");
  }

  // Distribution section
  async clickAddDistribution() {
    await this.page
      .getByRole("button", { name: "Legg til distribusjon" })
      .click();
  }

  async fillDistributionForm(data: {
    title: LocalizedStrings;
    description: LocalizedStrings;
    accessUrl: string;
    license: string;
    status?: string;
    reuserGuidelines?: string;
    format: string;
  }) {
    const dialog = this.page.getByRole("dialog");
    await this.fillLanguageField(
      data.title,
      "Tittel",
      ["Bokmål", "Nynorsk", "Engelsk"],
      false,
      dialog,
    );
    await this.fillLanguageField(
      data.description,
      "Beskrivelse",
      ["Bokmål", "Nynorsk", "Engelsk"],
      false,
      dialog,
    );

    await dialog.getByLabel("Lenke").fill(data.accessUrl);
    await dialog
      .getByRole("group", { name: "Lisens" })
      .getByRole("combobox")
      .click();
    await dialog
      .getByRole("option", { name: data.license, exact: true })
      .click();
    await dialog.getByLabel("Lenke").click();
    if (data.status) {
      await dialog
        .getByRole("group", { name: "Status" })
        .getByRole("combobox")
        .click();
      await dialog
        .getByRole("option", { name: data.status, exact: true })
        .click();
      await dialog.getByLabel("Lenke").click();
    }
    await dialog
      .getByRole("group", { name: "Format" })
      .getByRole("combobox")
      .click();
    await dialog
      .getByRole("group", { name: "Format" })
      .getByPlaceholder("Søk")
      .fill(data.format);
    await dialog
      .getByRole("option", { name: data.format, exact: true })
      .click();
    await this.page.waitForTimeout(100);
    await dialog.getByLabel("Lenke").click();
    if (data.reuserGuidelines) {
      await dialog
        .getByRole("button", { name: "Legg til retningslinjer for gjenbruk" })
        .click();
      await dialog
        .getByRole("textbox", { name: "Retningslinjer for gjenbruk" })
        .fill(data.reuserGuidelines);
    }
    await dialog.getByRole("button", { name: "Legg til", exact: true }).click();
  }

  async checkLanguage(language: string) {
    const languageGroup = this.page.getByRole("group", { name: "Språk" });
    const searchInput = languageGroup.getByPlaceholder("Søk");
    await searchInput.click();
    await searchInput.fill("");
    await searchInput.pressSequentially(language, { delay: 50 });
    const languageOption = languageGroup.getByRole("option", {
      name: new RegExp(language, "i"),
    });
    await languageOption.waitFor({ state: "visible", timeout: 10000 });
    await languageOption.click();
    // The selected language shows up as a chip (<data>) once the selection has
    // rendered. u-combobox then moves focus back to the input after ~100ms,
    // which reopens the list, so only close it after the chip is there.
    await expect(
      languageGroup
        .locator("data")
        .filter({ hasText: new RegExp(language, "i") }),
    ).toBeVisible({ timeout: 10000 });
    await this.closeOpenLists();
  }

  /**
   * Closes any open suggestion list. An open list covers the fields below it
   * and makes clicks on them time out. aria-expanded on the input is always
   * "true" on desktop, and the selected chips are also a listbox, so neither
   * says whether the list is open. Check the <u-datalist> element itself,
   * which is hidden when closed. The list must also stay closed for longer
   * than u-combobox's 100ms refocus delay, since that refocus reopens it.
   */
  private async closeOpenLists() {
    const openLists = this.page.locator("u-datalist").filter({ visible: true });
    await expect(async () => {
      // Escape would close a surrounding dialog if no list is open
      if ((await openLists.count()) > 0) {
        await this.page.keyboard.press("Escape");
      }
      await expect(openLists).toHaveCount(0, { timeout: 1000 });
      await this.page.waitForTimeout(300);
      expect(await openLists.count()).toBe(0);
    }).toPass({ timeout: 10000 });
  }

  async selectCoverageArea(value: string) {
    await this.closeOpenLists();
    await this.page
      .getByRole("group", { name: "Dekningsområde" })
      .getByRole("combobox")
      .click();
    await this.page
      .getByRole("group", { name: "Dekningsområde" })
      .getByPlaceholder("Søk")
      .fill(value);
    await this.page.getByRole("option", { name: value }).click();
    await this.page.waitForTimeout(100);
    await this.page.keyboard.press("Escape");
  }

  // Details section
  async addPeriod(from: string | null, to: string | null) {
    await this.page
      .getByRole("button", { name: "Legg til tidsperiode" })
      .click();
    const dialog = this.page.getByRole("dialog");
    const fromDateField = dialog.getByLabel("Fra", { exact: true });
    await expect(fromDateField).toBeVisible();
    await fromDateField.fill(from as string);
    const toDateField = dialog.getByLabel("Til", { exact: true });
    await expect(toDateField).toBeVisible();
    await toDateField.fill(to as string);
    await dialog.getByRole("button", { name: "Legg til" }).click();
  }

  async addLandingPage(url: string, clickAddButton: boolean = true) {
    if (clickAddButton) {
      await this.page
        .getByRole("button", { name: "Legg til landingsside" })
        .click();
    }
    await this.page.getByLabel("Landingsside").fill(url);
  }

  async selectDatasetType(type: string) {
    const typeField = this.page
      .getByRole("group", { name: "Type" })
      .getByRole("combobox");
    await typeField.click();
    const typeOption = this.page.getByRole("option", { name: type });
    await typeOption.waitFor({ state: "visible", timeout: 5000 });
    await typeOption.click();
  }

  async selectFrequency(frequency: string) {
    const frequencyField = this.page.getByRole("combobox", {
      name: "Frekvens",
    });
    await frequencyField.click();
    const frequencyOption = this.page.getByRole("option", { name: frequency });
    await frequencyOption.waitFor({ state: "visible", timeout: 5000 });
    await frequencyOption.click();
  }

  // Relations section
  async clickAddRelation() {
    await this.page.getByRole("button", { name: "Legg til relasjon" }).click();
  }

  async clickAddRelatedResource() {
    await this.page
      .getByRole("button", { name: "Legg til relaterte ressurser" })
      .click();
  }

  async selectRelationType(relationType: string) {
    const combobox = this.page
      .getByRole("dialog")
      .getByRole("group", { name: "Relasjonstype" })
      .getByRole("combobox");
    await combobox.click();
    await combobox.fill(relationType);
    await this.page
      .getByRole("dialog")
      .getByRole("option", { name: relationType })
      .click();
  }

  async selectRelationDatasets(datasets: string[], search?: string) {
    const group = this.page
      .getByRole("dialog")
      .getByRole("group", { name: "Dataset" });
    await group.getByRole("combobox").click();
    for (const dataset of datasets) {
      await group.getByPlaceholder("Søk").fill(search ?? dataset);
      await this.page
        .getByRole("dialog")
        .getByRole("option", { name: dataset })
        .click();
    }
    await this.closeOpenLists();
  }

  async clearRelationDatasetWithKeyboard() {
    const input = this.relationDatasetInput();
    await input.fill("");
    // The first Backspace focuses the last chip, the second removes it
    await input.press("Backspace");
    const chip = this.relationDatasetChips().last();
    await expect(chip).toBeFocused();
    await chip.press("Backspace");
    await expect(this.relationDatasetChips()).toHaveCount(0);
  }

  async dismissRelationForm(method: "cancel" | "close" | "escape") {
    const dialog = this.page.getByRole("dialog");
    const cancelButton = dialog.getByRole("button", { name: "Avbryt" });
    if (method === "cancel") {
      await cancelButton.click();
    } else if (method === "close") {
      await dialog.getByRole("button", { name: "Lukk dialogvindu" }).click();
    } else {
      // Move focus out of the combobox so Escape reaches the dialog
      await cancelButton.focus();
      await this.page.keyboard.press("Escape");
    }
    await expect(dialog).toBeHidden();
  }

  async expectRelationFormEmpty() {
    await expect(
      this.page
        .getByRole("dialog")
        .getByRole("group", { name: "Relasjonstype" })
        .getByRole("combobox"),
    ).toHaveValue("");
    await expect(this.relationDatasetInput()).toHaveValue("");
    await expect(this.relationDatasetChips()).toHaveCount(0);
  }

  async expectRelationOptionAlreadyRelated(dataset: string) {
    await this.relationDatasetInput().click();
    // Selected chips are also options, so only look inside the list
    await expect(
      this.page
        .getByRole("dialog")
        .locator("u-datalist")
        .getByRole("option", { name: dataset }),
    ).toContainText("Allerede lagt til");
    await this.closeOpenLists();
  }

  private relationDatasetInput() {
    return this.page
      .getByRole("dialog")
      .getByRole("group", { name: "Dataset" })
      .getByRole("combobox");
  }

  private relationDatasetChips() {
    return this.page
      .getByRole("dialog")
      .getByRole("group", { name: "Dataset" })
      .locator("data");
  }

  async submitRelationForm() {
    await this.page
      .getByRole("dialog")
      .getByRole("button", { name: "Legg til" })
      .click();
  }

  async submitRelationUpdate() {
    await this.page
      .getByRole("dialog")
      .getByRole("button", { name: "Oppdater" })
      .click();
  }

  async fillRelationForm(data: {
    relationType: string;
    datasets: string[];
    search?: string;
  }) {
    await this.selectRelationType(data.relationType);
    await this.selectRelationDatasets(data.datasets, data.search);
    await this.submitRelationForm();
  }

  async clickEditRelation(dataset: string) {
    await this.relationRow(dataset)
      .getByRole("button", { name: "Rediger" })
      .click();
  }

  async expectRelationRow(relationType: string, dataset: string) {
    await expect(this.relationRow(dataset)).toContainText(relationType);
  }

  async expectRelationRowCount(dataset: string, count: number) {
    await expect(this.relationRow(dataset)).toHaveCount(count);
  }

  async expectRelationError(message: string) {
    await expect(
      this.page
        .getByRole("dialog")
        .getByRole("group", { name: "Dataset" })
        .getByText(message),
    ).toBeVisible();
  }

  private relationRow(dataset: string) {
    return this.page
      .getByRole("table")
      .filter({
        has: this.page.getByRole("columnheader", { name: "Relasjonstype" }),
      })
      .getByRole("row")
      .filter({ hasText: dataset });
  }

  async fillRelatedResourceForm(data: {
    prefLabel: LocalizedStrings;
    uri: string;
  }) {
    const dialog = this.page.getByRole("dialog");
    await this.fillLanguageField(
      data.prefLabel,
      "Tittel",
      ["Bokmål", "Nynorsk", "Engelsk"],
      false,
      dialog,
    );
    await dialog.getByLabel("Lenke").fill(data.uri);
    await dialog.getByRole("button", { name: "Legg til" }).click();
  }

  // Concept section
  async selectConcept(concept: string) {
    await this.page
      .getByRole("group", { name: "Begreper" })
      .getByRole("combobox")
      .click();
    await this.page
      .getByRole("group", { name: "Begreper" })
      .getByPlaceholder("Søk")
      .fill(concept);
    await this.page.getByRole("option", { name: concept }).click();
    await this.page.waitForTimeout(100);
    await this.page.keyboard.press("Escape");
  }

  async fillKeywords(keywords: LocalizedStrings) {
    await this.fillLanguageField(
      keywords,
      "Nøkkelord",
      ["Bokmål", "Nynorsk", "Engelsk"],
      false,
    );
  }

  // Information Model section
  async selectInformationModelFromFdk(
    searchTerm: string,
    optionName: string | RegExp,
  ) {
    const informationModelGroup = this.page.getByRole("group", {
      name: "Informasjonsmodell fra Data.norge.no",
    });
    await informationModelGroup.waitFor({ state: "visible", timeout: 15000 });
    const searchInput = informationModelGroup.getByPlaceholder("Søk");
    await searchInput.click();
    await searchInput.fill("");
    await searchInput.pressSequentially(searchTerm, { delay: 50 });
    const option = informationModelGroup.getByRole("option", {
      name: optionName,
    });
    await option.waitFor({ state: "visible", timeout: 10000 });
    await option.click();
    await this.page.waitForTimeout(100);
    await searchInput.press("Escape");
  }

  async clickAddInformationModelFromOtherSources() {
    await this.page
      .getByRole("button", {
        name: "Legg til informasjonsmodell fra andre kilder",
      })
      .click();
  }

  async addInformationModelFromOtherSources(
    value: UriWithLabel,
    open: string[],
    clear: boolean,
  ) {
    await this.clickAddInformationModelFromOtherSources();
    await this.fillUrlWithLabelModal("", value, open, clear);
  }

  // Contact Point section
  async clickAddContactPoint() {
    await this.page
      .getByRole("button", { name: "Legg til kontaktpunkt" })
      .click();
  }

  async fillContactPointForm(data: {
    email: string;
    phone: string;
    url: string;
  }) {
    await this.page.getByLabel("E-post").fill(data.email);
    await this.page.getByLabel("Telefon").fill(data.phone);
    await this.page.getByLabel("Kontaktside").fill(data.url);
  }

  // Auto-save testing helpers
  async expectRestoreDialog() {
    await expect(this.page.getByRole("dialog")).toBeVisible();
    await expect(
      this.page.getByRole("heading", { name: "Ulagrede endringer" }),
    ).toBeVisible();
    await expect(
      this.page.getByRole("button", { name: "Gjenopprett" }),
    ).toBeVisible();
    await expect(
      this.page.getByRole("button", { name: "Forkast" }),
    ).toBeVisible();
  }

  async clickRestoreButton() {
    await this.page.getByRole("button", { name: "Gjenopprett" }).click();
    await this.page
      .getByRole("dialog")
      .waitFor({ state: "hidden", timeout: 5000 });
  }

  async clickDiscardButton() {
    await this.page.getByRole("button", { name: "Forkast" }).click();
    await this.page
      .getByRole("dialog")
      .waitFor({ state: "hidden", timeout: 5000 });
  }

  async expectNoRestoreDialog() {
    await this.page
      .getByRole("dialog")
      .waitFor({ state: "hidden", timeout: 5000 });
  }

  async waitForAutoSaveToComplete() {
    // Wait for background autosave requests to settle
    await this.page.waitForLoadState("networkidle");
  }
}
