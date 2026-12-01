const { BasePage } = require("./base.page");
const messages = require("../data/messages.json");

class DashboardPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator("#heading");
    this.userLabel = page.locator("#user-label");
    this.reservations = page.locator("#reservations");
    this.refreshButton = page.locator("#refresh");
    this.logoutButton = page.locator("#logout");
  }

  async open() {
    await this.goto("dashboard.html");
  }

  reservationByGuest(name) {
    return this.reservations.locator(".reservation").filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  async refresh() {
    await this.refreshButton.click();
  }

  async openNewReservation() {
    await this.page.getByRole("link", { name: messages.navigation.newReservation }).click();
  }

  async clickEditOnReservation(guestName) {
    await this.reservationByGuest(guestName)
      .getByRole("link", { name: messages.navigation.edit })
      .click();
  }

  async reservationIdForGuest(guestName) {
    const href = await this.reservationByGuest(guestName)
      .getByRole("link", { name: messages.navigation.edit })
      .getAttribute("href");
    if (!href) throw new Error(`No se encontró el enlace de edición: ${guestName}`);
    return new URL(href, this.page.url()).searchParams.get("id");
  }

  async requestCancellation(guestName) {
    await this.reservationByGuest(guestName)
      .getByRole("button", { name: messages.navigation.cancel })
      .click();
  }

  async confirmCancellation() {
    await this.confirmAlert(messages.buttons.confirmCancellation);
  }

  async declineCancellation() {
    await this.alert.getByRole("button", { name: messages.buttons.no }).click();
  }

  async logout() {
    await this.logoutButton.click();
  }
}

module.exports = { DashboardPage };
