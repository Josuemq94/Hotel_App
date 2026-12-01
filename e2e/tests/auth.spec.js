const { test, expect } = require("../fixtures/e2e.fixtures");
const authData = require("../data/auth.json");
const messages = require("../data/messages.json");
const { materialize, resolveMessage } = require("../helpers/data");

test("la página inicial ofrece acceso a iniciar sesión", async ({
  page,
  landingPage,
  authPage,
}) => {
  await landingPage.open();

  await expect(landingPage.heading).toBeVisible();
  await landingPage.goToLogin();

  await expect(page).toHaveURL(/login\.html$/);
  await expect(authPage.loginHeading).toBeVisible();
  await expect(authPage.loginEmail).toBeVisible();
});

test("la página inicial navega al registro de clientes", async ({
  page,
  landingPage,
  authPage,
}) => {
  await landingPage.open();

  await expect(landingPage.registerLink).toBeVisible();
  await landingPage.goToRegister();

  await expect(page).toHaveURL(/register\.html$/);
  await expect(authPage.registerHeading).toBeVisible();
  await expect(authPage.registerName).toBeVisible();
});

test("un cliente se registra y llega al inicio de sesión", async ({
  page,
  authPage,
}) => {
  const user = materialize(authData.registration.valid);
  await authPage.openRegistration();
  await authPage.fillRegistration(user);
  await authPage.submitRegistration();

  await expect(authPage.alertTitle).toHaveText(messages.alerts.accountCreated.title);
  await expect(authPage.alertMessage).toContainText(
    messages.alerts.accountCreated.message,
  );
  await authPage.confirmAlert(messages.buttons.goToLogin);

  await expect(page).toHaveURL(/login\.html$/);
  await expect(authPage.loginHeading).toBeVisible();
  await page.reload();
  await expect(authPage.loginHeading).toBeVisible();
});

for (const caso of authData.registration.invalid) {
  test(`el registro rechaza datos inválidos: ${caso.name}`, async ({
    page,
    authPage,
  }) => {
    const user = materialize(caso.user);
    await authPage.openRegistration();
    await authPage.fillRegistration(user);
    await authPage.submitRegistration();

    await expect
      .poll(() =>
        authPage.isFieldInvalid(authPage.registrationField(caso.invalidField)),
      )
      .toBe(true);
    await expect(authPage.alert).toBeHidden();
    await expect(page).toHaveURL(/register\.html$/);
    await expect(authPage.registerHeading).toBeVisible();
    await page.reload();
    await expect(authPage.registerEmail).toHaveValue("");
  });
}

test("el registro informa cuando el correo ya está registrado", async ({
  page,
  authPage,
}) => {
  const user = materialize(authData.registration.duplicate);
  await authPage.openRegistration();
  await authPage.fillRegistration(user);
  await authPage.submitRegistration();
  await expect(authPage.alertTitle).toHaveText(messages.alerts.accountCreated.title);
  await authPage.confirmAlert(messages.buttons.goToLogin);

  await authPage.goToRegister();
  await authPage.fillRegistration(user);
  await authPage.submitRegistration();

  await expect(authPage.alertTitle).toHaveText(
    resolveMessage(user.expectedTitle),
  );
  await expect(authPage.alertMessage).toContainText(
    resolveMessage(user.expectedMessage),
  );
  await expect(page).toHaveURL(/register\.html$/);
});

test("el inicio de sesión impide enviar campos vacíos", async ({
  page,
  authPage,
}) => {
  const credentials = authData.login.emptyCredentials;
  await authPage.openLogin();
  await authPage.fillLogin(credentials);
  await authPage.submitLogin();

  await expect
    .poll(() => authPage.isFieldInvalid(authPage.loginField(credentials.invalidField)))
    .toBe(true);
  await expect(authPage.alert).toBeHidden();
  await expect(page).toHaveURL(/login\.html$/);
  await expect(authPage.loginHeading).toBeVisible();
});

test("el inicio de sesión muestra un error para credenciales inválidas", async ({
  page,
  authPage,
}) => {
  const credentials = materialize(authData.login.invalidCredentials);
  await authPage.openLogin();
  await authPage.fillLogin(credentials);
  await authPage.submitLogin();

  await expect(authPage.alertTitle).toHaveText(
    resolveMessage(credentials.expectedTitle),
  );
  await expect(authPage.alertMessage).toContainText(
    resolveMessage(credentials.expectedMessage),
  );
  await expect(page).toHaveURL(/login\.html$/);
  await expect(authPage.loginHeading).toBeVisible();
});

test("la sesión autenticada persiste al recargar el dashboard", async ({
  page,
  loggedInUser,
  dashboardPage,
}) => {
  await expect(page).toHaveURL(/dashboard\.html$/);
  await expect(dashboardPage.heading).toHaveText(messages.headings.reservations);
  await expect(dashboardPage.userLabel).toHaveText(loggedInUser.email);
  await page.reload();
  await expect(dashboardPage.userLabel).toHaveText(loggedInUser.email);
  await expect(dashboardPage.heading).toBeVisible();
});

test("cerrar sesión impide volver a acceder al dashboard", async ({
  page,
  loggedInUser,
  dashboardPage,
  landingPage,
}) => {
  await dashboardPage.logout();
  await expect(page).toHaveURL(/index\.html$/);
  await dashboardPage.open();

  await expect(dashboardPage.alertTitle).toHaveText(
    messages.alerts.sessionRequired.title,
  );
  await dashboardPage.confirmSessionRequired();
  await expect(landingPage.heading).toBeVisible();
});
