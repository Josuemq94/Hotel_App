const { BasePage } = require("./base.page");
const messages = require("../data/messages.json");

class ReservationsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator("#form-title");
    this.form = page.locator("#reservation-form");
    this.guestName = page.locator("#guestName");
    this.email = page.locator("#email");
    this.roomType = page.locator("#roomType");
    this.guests = page.locator("#guests");
    this.checkIn = page.locator("#checkIn");
    this.checkOut = page.locator("#checkOut");
    this.estimate = page.locator("#estimate");
    this.submitButton = page.getByRole("button", {
      name: messages.navigation.confirmReservation,
    });
  }

  async open() {
    await this.goto("reservation.html");
  }

  async openForEdit(id) {
    await this.goto(`reservation.html?id=${encodeURIComponent(id)}`);
  }

  field(name) {
    const fields = {
      guestName: this.guestName,
      email: this.email,
      guests: this.guests,
      checkIn: this.checkIn,
      checkOut: this.checkOut,
    };
    if (!fields[name]) throw new Error(`Campo de reserva desconocido: ${name}`);
    return fields[name];
  }

  async fillReservation({ guestName, email, roomType, guests, checkIn, checkOut }) {
    if (guestName !== undefined) await this.guestName.fill(guestName);
    if (email !== undefined) await this.email.fill(email);
    if (roomType !== undefined) await this.roomType.selectOption(roomType);
    if (guests !== undefined) await this.guests.fill(String(guests));
    if (checkIn !== undefined) await this.checkIn.fill(checkIn);
    if (checkOut !== undefined) await this.checkOut.fill(checkOut);
  }

  async submit() {
    await this.submitButton.click();
  }
}

module.exports = { ReservationsPage };
