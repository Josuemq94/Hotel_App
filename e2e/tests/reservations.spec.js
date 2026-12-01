const { test, expect } = require("../fixtures/e2e.fixtures");
const authData = require("../data/auth.json");
const messages = require("../data/messages.json");
const reservationData = require("../data/reservations.json");
const { materialize, resolveMessage } = require("../helpers/data");
const { dateRange } = require("../helpers/dates");
const { registerAndLogin } = require("../helpers/auth");
const { createReservationAndVerify } = require("../helpers/reservations");

test("un visitante no autenticado no puede abrir el formulario de reserva", async ({
  page,
  reservationPage,
  landingPage,
}) => {
  await reservationPage.open();

  await expect(reservationPage.alertTitle).toHaveText(
    messages.alerts.sessionRequired.title,
  );
  await reservationPage.confirmSessionRequired();
  await expect(landingPage.heading).toBeVisible();
});

test("el formulario muestra los datos del cliente y estima el precio", async ({
  page,
  loggedInUser,
  dashboardPage,
  reservationPage,
}) => {
  await dashboardPage.openNewReservation();

  await expect(page).toHaveURL(/reservation\.html$/);
  await expect(reservationPage.heading).toHaveText(
    messages.headings.createReservation,
  );
  await expect(reservationPage.guestName).toHaveValue(
    authData.registration.valid.name,
  );
  await expect(reservationPage.email).toHaveValue(loggedInUser.email);
  const dates = dateRange(
    reservationData.valid.checkInOffsetDays,
    reservationData.valid.nights,
  );
  await reservationPage.fillReservation({
    roomType: reservationData.valid.roomType,
    guests: reservationData.valid.guests,
    ...dates,
  });
  await expect(reservationPage.estimate).toHaveText(
    reservationData.valid.expectedEstimate,
  );
  await page.reload();
  await expect(reservationPage.email).toHaveValue(loggedInUser.email);
  await expect(reservationPage.heading).toHaveText(
    messages.headings.createReservation,
  );
});

test("crear una reserva la muestra en el dashboard y persiste al recargar", async ({
  reservationCleanup,
  loggedInUser,
  dashboardPage,
  reservationPage,
  page,
}) => {
  const scenario = materialize(reservationData.valid, {
    uniqueEmail: loggedInUser.email,
  });
  const reservation = await createReservationAndVerify({
    reservationPage,
    dashboardPage,
    scenario,
    user: loggedInUser,
  });

  await dashboardPage.refresh();
  await expect(reservation).toBeVisible();
  await page.reload();
  await expect(
    dashboardPage.reservationByGuest(scenario.guestName),
  ).toBeVisible();
});

for (const caso of reservationData.invalid) {
  test(`la reserva inválida ${caso.name} no se guarda`, async ({
    loggedInUser,
    dashboardPage,
    reservationPage,
    page,
  }) => {
    await dashboardPage.openNewReservation();
    const dates =
      caso.checkInOffsetDays === undefined
        ? {}
        : dateRange(caso.checkInOffsetDays, caso.nights);
    await reservationPage.fillReservation({ ...caso, ...dates });
    await reservationPage.submit();

    if (caso.invalidField) {
      await expect
        .poll(() =>
          reservationPage.isFieldInvalid(
            reservationPage.field(caso.invalidField),
          ),
        )
        .toBe(true);
      await expect(reservationPage.alert).toBeHidden();
    } else {
      await expect(reservationPage.alertTitle).toHaveText(
        resolveMessage(caso.expectedTitle),
      );
      await expect(reservationPage.alertMessage).toContainText(
        resolveMessage(caso.expectedMessage),
      );
      await reservationPage.confirmAlert();
    }

    await expect(page).toHaveURL(/reservation\.html$/);
    await page.reload();
    await expect(reservationPage.heading).toHaveText(
      messages.headings.createReservation,
    );
  });
}

test("editar una reserva actualiza los datos visibles y persistidos", async ({
  reservationCleanup,
  loggedInUser,
  dashboardPage,
  reservationPage,
  page,
}) => {
  const original = materialize(reservationData.valid, {
    uniqueEmail: loggedInUser.email,
  });
  await createReservationAndVerify({
    reservationPage,
    dashboardPage,
    scenario: original,
    user: loggedInUser,
  });

  await dashboardPage.clickEditOnReservation(original.guestName);
  await expect(page).toHaveURL(/reservation\.html\?id=/);
  const updated = materialize(reservationData.edit);
  await expect(reservationPage.heading).toHaveText(
    messages.headings.editReservation,
  );
  await expect(reservationPage.guestName).toHaveValue(original.guestName);
  const dates = dateRange(updated.checkInOffsetDays, updated.nights);
  await reservationPage.fillReservation({
    guestName: updated.guestName,
    roomType: updated.roomType,
    guests: updated.guests,
    ...dates,
  });
  await reservationPage.submit();

  await expect(reservationPage.alertTitle).toHaveText(
    messages.alerts.reservationEdited.title,
  );
  await expect(page).toHaveURL(/dashboard\.html$/);
  const reservation = dashboardPage.reservationByGuest(updated.guestName);
  await expect(reservation).toBeVisible();
  await expect(reservation).toContainText(updated.roomType);
  await expect(reservation).toContainText(updated.expectedPrice);
  await page.reload();
  await expect(
    dashboardPage.reservationByGuest(updated.guestName),
  ).toBeVisible();
});

test("cancelar una reserva la elimina y la eliminación persiste", async ({
  reservationCleanup,
  loggedInUser,
  dashboardPage,
  reservationPage,
  page,
}) => {
  const scenario = materialize(reservationData.valid, {
    uniqueEmail: loggedInUser.email,
  });
  const reservation = await createReservationAndVerify({
    reservationPage,
    dashboardPage,
    scenario,
    user: loggedInUser,
  });
  await dashboardPage.requestCancellation(scenario.guestName);
  await expect(dashboardPage.alertTitle).toHaveText(
    messages.alerts.cancelReservation.title,
  );
  await dashboardPage.confirmCancellation();

  await expect(dashboardPage.alertTitle).toHaveText(
    messages.alerts.cancelReservation.confirmed,
  );
  await expect(reservation).toHaveCount(0);
  await page.reload();
  await expect(
    dashboardPage.reservationByGuest(scenario.guestName),
  ).toHaveCount(0);
});

test("descartar la confirmación de cancelación conserva la reserva", async ({
  reservationCleanup,
  loggedInUser,
  dashboardPage,
  reservationPage,
  page,
}) => {
  const scenario = materialize(reservationData.valid, {
    uniqueEmail: loggedInUser.email,
  });
  const reservation = await createReservationAndVerify({
    reservationPage,
    dashboardPage,
    scenario,
    user: loggedInUser,
  });
  await dashboardPage.requestCancellation(scenario.guestName);
  await dashboardPage.declineCancellation();

  await expect(reservation).toBeVisible();
  await page.reload();
  await expect(
    dashboardPage.reservationByGuest(scenario.guestName),
  ).toBeVisible();
});

test("un cliente no puede consultar la reserva de otra cuenta", async ({
  reservationCleanup,
  loggedInUser,
  authPage,
  dashboardPage,
  reservationPage,
  landingPage,
  page,
}) => {
  const scenario = materialize(reservationData.valid, {
    uniqueEmail: loggedInUser.email,
  });
  await createReservationAndVerify({
    reservationPage,
    dashboardPage,
    scenario,
    user: loggedInUser,
  });
  const reservationId = await dashboardPage.reservationIdForGuest(
    scenario.guestName,
  );
  expect(reservationId).toBeTruthy();

  await dashboardPage.logout();
  await expect(page).toHaveURL(/index\.html$/);
  const otherUser = materialize(authData.registration.valid);
  await registerAndLogin(authPage, otherUser);
  await reservationPage.openForEdit(reservationId);

  await expect(reservationPage.alertTitle).toHaveText(
    messages.alerts.sessionRequired.title,
  );
  await expect(reservationPage.alertMessage).toContainText(
    messages.alerts.reservationNotFound,
  );
  await reservationPage.confirmSessionRequired();
  await expect(landingPage.heading).toBeVisible();
});
