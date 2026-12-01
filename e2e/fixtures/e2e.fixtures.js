const { test: base, expect } = require("@playwright/test");
const { environment } = require("../config/environment");
const { registerAndLogin } = require("../helpers/auth");
const { materialize } = require("../helpers/data");
const logger = require("../helpers/logger");
const authData = require("../data/auth.json");
const { AuthPage } = require("../pages/auth.page");
const { DashboardPage } = require("../pages/dashboard.page");
const { LandingPage } = require("../pages/landing.page");
const { ReservationsPage } = require("../pages/reservations.page");
const { RoomsPage } = require("../pages/rooms.page");

const test = base.extend({
  testLogger: [
    async ({}, use, testInfo) => {
      logger.info("e2e.test.started", {
        test: testInfo.title,
        file: testInfo.file,
      });
      try {
        await use();
      } finally {
        logger.info("e2e.test.finished", {
          test: testInfo.title,
          status: testInfo.status,
        });
      }
    },
    { auto: true },
  ],
  landingPage: async ({ page }, use) => use(new LandingPage(page)),
  authPage: async ({ page }, use) => use(new AuthPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  roomsPage: async ({ page }, use) => use(new RoomsPage(page)),
  reservationPage: async ({ page }, use) => use(new ReservationsPage(page)),
  loggedInUser: async ({ authPage, page }, use, testInfo) => {
    const user = materialize(authData.registration.valid);
    await registerAndLogin(authPage, user);
    await page.waitForURL(/dashboard\.html$/);

    const baseURL = testInfo.project.use.baseURL || environment.baseURL;
    const authCookie = (await page.context().cookies(baseURL)).find(
      (cookie) => cookie.name === "hotel_token",
    );
    if (!authCookie?.value) {
      throw new Error("El login E2E no estableció la cookie hotel_token.");
    }

    const response = await page.context().request.get(
      new URL("/api/auth/me", baseURL).toString(),
      { headers: { Cookie: `hotel_token=${authCookie.value}` } },
    );
    if (!response.ok()) {
      throw new Error(
        `La sesión E2E no está autenticada (HTTP ${response.status()}).`,
      );
    }
    const { data: authenticatedUser } = await response.json();
    if (authenticatedUser.email !== user.email) {
      throw new Error("La sesión E2E pertenece a un usuario inesperado.");
    }

    await use(user);
  },
  reservationCleanup: async ({ page }, use, testInfo) => {
    const reservations = new Map();
    const pendingResponses = [];
    const baseURL = testInfo.project.use.baseURL || environment.baseURL;

    const trackReservation = async (response) => {
      if (
        response.request().method() !== "POST" ||
        !response.url().endsWith("/api/reservations") ||
        response.status() !== 201
      ) {
        return;
      }
      const body = await response.json();
      const id = body.data?._id;
      const cookies = await page.context().cookies(baseURL);
      const authCookie = cookies.find((cookie) => cookie.name === "hotel_token");
      if (id && authCookie) reservations.set(id, authCookie.value);
    };

    const onResponse = (response) => {
      pendingResponses.push(trackReservation(response));
    };
    page.on("response", onResponse);
    try {
      await use(reservations);
    } finally {
      page.off("response", onResponse);
      await Promise.all(pendingResponses);
      const failures = [];
      for (const [id, token] of reservations) {
        const response = await page.context().request.delete(
          new URL(`/api/reservations/${id}`, baseURL).toString(),
          { headers: { Cookie: `hotel_token=${token}` } },
        );
        if (response.status() !== 204 && response.status() !== 404) {
          failures.push(`${id} (${response.status()})`);
        }
      }
      if (failures.length) {
        logger.error("e2e.reservation.cleanup.failed", { failures });
        throw new Error(`No se pudieron limpiar reservas E2E: ${failures.join(", ")}`);
      }
    }
  },
});

module.exports = { test, expect };
