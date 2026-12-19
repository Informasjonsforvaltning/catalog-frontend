import { expect, Locator, Page } from "@playwright/test";

export default class InformationModelDetailPage {
  readonly page: Page;
  readonly editButton: Locator;
  readonly deleteButton: Locator;
  readonly publishSwitch: Locator;
  readonly informationModelId: Locator;
  readonly contactPoint: Locator;
  readonly confirmDeleteDialog: Locator;
  readonly historyTab: Locator;
  readonly history: Locator;

  constructor(page: Page) {
    this.page = page;
    this.editButton = page.getByTestId("edit-information-model-button");
    this.deleteButton = page.getByTestId("delete-information-model-button");
    this.publishSwitch = page.getByTestId("information-model-publish-switch");
    this.informationModelId = page.getByTestId("information-model-id");
    this.contactPoint = page.getByTestId("information-model-contact-point");
    this.confirmDeleteDialog = this.confirmDialog("Bekreft sletting");
    this.historyTab = page.getByRole("tab", { name: "Endringshistorikk" });
    this.history = page.getByTestId("information-model-history");
  }

  async goto(catalogId: string, informationModelId: string) {
    await this.page.goto(
      `/catalogs/${catalogId}/information-models/${informationModelId}`,
    );
  }

  async clickEdit() {
    await this.editButton.click();
  }

  async deleteInformationModel() {
    await this.deleteButton.click();
    await expect(this.confirmDeleteDialog).toBeVisible();
    await this.confirmDeleteDialog
      .getByRole("button", { name: "Slett" })
      .click();
  }

  async expectTitle(title: string) {
    await expect(this.page.getByRole("heading", { name: title })).toBeVisible();
  }

  async expectInformationModelId(informationModelId: string) {
    await expect(this.informationModelId).toContainText(informationModelId);
  }

  private confirmDialog(title: string) {
    return this.page.getByRole("dialog").filter({ hasText: title });
  }

  async publish() {
    await expect(this.publishSwitch).not.toBeChecked();
    await this.publishSwitch.click();
    await this.confirmDialog("Bekreft publisering")
      .getByRole("button", { name: "Publiser" })
      .click();
    await expect(this.publishSwitch).toBeChecked();
  }

  async unpublish() {
    await expect(this.publishSwitch).toBeChecked();
    await this.publishSwitch.click();
    await this.confirmDialog("Bekreft avpublisering")
      .getByRole("button", { name: "Avpubliser" })
      .click();
    await expect(this.publishSwitch).not.toBeChecked();
  }

  async expectPublished(published: boolean) {
    if (published) {
      await expect(this.publishSwitch).toBeChecked();
    } else {
      await expect(this.publishSwitch).not.toBeChecked();
    }
  }

  async expectDeleteEnabled(enabled: boolean) {
    if (enabled) {
      await expect(this.deleteButton).toBeEnabled();
    } else {
      await expect(this.deleteButton).toBeDisabled();
    }
  }

  async expectContactPoint(text: string) {
    await expect(this.contactPoint).toContainText(text);
  }

  /** Each change is a collapsed details element, toggled by a button. */
  private historyEntries() {
    return this.history.getByRole("button", { expanded: false });
  }

  async openHistory() {
    await this.historyTab.click();
    await expect(this.historyTab).toHaveAttribute("aria-selected", "true");
  }

  async expectHistoryEntryCount(count: number) {
    await expect(this.historyEntries()).toHaveCount(count);
  }

  async expectNewestChangeToContain(text: string) {
    await this.historyEntries().first().click();
    await expect(this.history).toContainText(text);
  }
}
