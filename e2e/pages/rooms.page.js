const { BasePage } = require("./base.page");
const messages = require("../data/messages.json");

class RoomsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole("heading", { name: messages.headings.rooms });
    this.availabilityForm = page.locator("#availability-form");
    this.roomType = page.locator("#availability-type");
    this.checkIn = page.locator("#availability-checkIn");
    this.checkOut = page.locator("#availability-checkOut");
    this.searchButton = page.getByRole("button", { name: messages.availability.search });
    this.resultCount = page.locator("#availability-count");
    this.results = page.locator("#availability-results");
  }

  async open() {
    const authResponsePromise = this.page.waitForResponse(
      (response) =>
        response.request().method() === "GET" &&
        new URL(response.url()).pathname === "/api/auth/me",
    );
    await this.goto("rooms.html");
    const authResponse = await authResponsePromise;

    if (authResponse.ok()) {
      await this.heading.waitFor({ state: "visible" });
      await this.availabilityForm.waitFor({ state: "visible" });
      await this.page.waitForFunction(() =>
        Boolean(document.querySelector("#user-label")?.textContent?.trim()),
      );
      await this.alert.waitFor({ state: "hidden" });
    } else {
      await this.alert.waitFor({ state: "visible" });
    }
  }

  get availabilityCards() {
    return this.results.locator(".availability-card");
  }

  availabilityField(name) {
    const fields = {
      checkIn: this.checkIn,
      checkOut: this.checkOut,
    };
    if (!fields[name]) throw new Error(`Campo de disponibilidad desconocido: ${name}`);
    return fields[name];
  }

  async searchAvailability({ type, checkIn, checkOut }) {
    if (type) await this.roomType.selectOption(type);
    if (checkIn) await this.checkIn.fill(checkIn);
    if (checkOut) await this.checkOut.fill(checkOut);
    await this.searchButton.click();
  }
}

module.exports = { RoomsPage };
