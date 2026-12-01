const { test, expect } = require("../fixtures/e2e.fixtures");
const searchData = require("../data/room-search.json");
const messages = require("../data/messages.json");
const { dateOffset, dateRange } = require("../helpers/dates");
const { resolveMessage } = require("../helpers/data");

test("un visitante no autenticado no puede buscar habitaciones", async ({
  page,
  roomsPage,
  landingPage,
}) => {
  await roomsPage.open();

  await expect(roomsPage.alertTitle).toHaveText(
    messages.alerts.sessionRequired.title,
  );
  await roomsPage.confirmSessionRequired();
  await expect(landingPage.heading).toBeVisible();
});

test("un cliente consulta disponibilidad para un rango válido", async ({
  loggedInUser,
  roomsPage,
}) => {
  await roomsPage.open();
  await expect(roomsPage.heading).toBeVisible();
  await expect(roomsPage.availabilityForm).toBeVisible();

  const dates = dateRange(
    searchData.valid.checkInOffsetDays,
    searchData.valid.nights,
  );
  await roomsPage.searchAvailability({ ...dates, type: searchData.valid.type });

  await expect(roomsPage.resultCount).toContainText(
    messages.availability.count,
  );
  await expect(roomsPage.results).toBeVisible();
  const count = await roomsPage.availabilityCards.count();
  expect(count).toBeGreaterThan(0);
  await expect(roomsPage.availabilityCards.first()).toContainText(
    searchData.valid.type,
  );
});

for (const caso of searchData.invalid) {
  test(`la búsqueda inválida ${caso.name} se rechaza sin guardar resultados`, async ({
    page,
    loggedInUser,
    roomsPage,
  }) => {
    await roomsPage.open();
    const dates =
      caso.checkInOffsetDays === undefined
        ? { checkOut: dateOffset(caso.checkOutOffsetDays) }
        : dateRange(caso.checkInOffsetDays, caso.nights);

    await roomsPage.searchAvailability({ ...dates, type: caso.type });

    if (caso.invalidField) {
      await expect
        .poll(() =>
          roomsPage.isFieldInvalid(
            roomsPage.availabilityField(caso.invalidField),
          ),
        )
        .toBe(true);
      await expect(roomsPage.alert).toBeHidden();
    } else {
      await expect(roomsPage.alertTitle).toHaveText(
        resolveMessage(caso.expectedTitle),
      );
      await expect(roomsPage.alertMessage).toContainText(
        resolveMessage(caso.expectedMessage),
      );
      await roomsPage.confirmAlert();
    }

    await expect(page).toHaveURL(/rooms\.html$/);
    await page.reload();
    await expect(roomsPage.results).toBeEmpty();
  });
}
