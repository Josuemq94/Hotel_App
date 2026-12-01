const messages = require("../data/messages.json");

class BasePage {
  constructor(page) {
    this.page = page;
    this.navigationToggle = page.locator("#hb-toggle");
    this.navigationDrawer = page.locator("#hb-drawer");
    this.alert = page.locator(".swal2-popup");
    this.alertTitle = page.locator(".swal2-title");
    this.alertMessage = page.locator(".swal2-html-container");
  }

  async goto(path) {
    await this.page.goto(path);
  }

  async openNavigation() {
    await this.navigationToggle.click();
  }

  async navigateFromMenu(label) {
    await this.openNavigation();
    await this.navigationDrawer.getByRole("link", { name: label }).click();
  }

  async confirmAlert(label = messages.buttons.ok) {
    await this.alert.getByRole("button", { name: label }).click();
  }

  async confirmSessionRequired() {
    await this.confirmAlert();
    await this.page.waitForURL(/index\.html$/);
  }

  async isFieldInvalid(locator) {
    return locator.evaluate((field) => !field.validity.valid);
  }
}

module.exports = { BasePage };
