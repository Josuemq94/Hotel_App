const { expect } = require("@playwright/test");
const messages = require("../data/messages.json");
const { dateRange } = require("./dates");

async function createReservationAndVerify({
  reservationPage,
  dashboardPage,
  scenario,
  user,
}) {
  await dashboardPage.openNewReservation();
  await expect(reservationPage.email).not.toHaveValue("");
  const dates = dateRange(scenario.checkInOffsetDays, scenario.nights);
  await reservationPage.fillReservation({ ...scenario, ...dates });
  await reservationPage.submit();

  await expect(reservationPage.alertTitle).toHaveText(
    messages.alerts.reservationCreated.title,
  );
  await expect(reservationPage.page).toHaveURL(/dashboard\.html$/);
  await expect(dashboardPage.heading).toHaveText(messages.headings.reservations);

  const reservation = dashboardPage.reservationByGuest(scenario.guestName);
  await expect(reservation).toBeVisible();
  await expect(reservation).toContainText(user.email);
  await expect(reservation).toContainText(scenario.roomType);
  await expect(reservation).toContainText(scenario.expectedPrice);
  return reservation;
}

module.exports = { createReservationAndVerify };
