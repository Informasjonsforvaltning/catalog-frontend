import { expect, Locator, Page } from "@playwright/test";

export default class ActivityLogPage {
  readonly page: Page;
  readonly activityLogTab: Locator;
  readonly activityLog: Locator;

  constructor(page: Page) {
    this.page = page;
    this.activityLogTab = page.getByRole("tab", { name: "Aktivitetslogg" });
    this.activityLog = page.getByTestId("information-model-activity-log");
  }

  async goto(catalogId: string) {
    await this.page.goto(`/catalogs/${catalogId}/activity-log`);
  }

  async openFromTab(catalogId: string) {
    await this.activityLogTab.click();
    await expect(this.page).toHaveURL(`/catalogs/${catalogId}/activity-log`);
  }

  private changeTo(title: string) {
    return this.activityLog.getByRole("link", { name: title }).first();
  }

  async expectChangeTo(title: string) {
    await expect(this.changeTo(title)).toBeVisible();
  }

  async openChangeTo(title: string) {
    await this.changeTo(title).click();
  }
}
