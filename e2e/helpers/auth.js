const messages = require("../data/messages.json");

async function registerAndLogin(authPage, user) {
  await authPage.openRegistration();
  await authPage.fillRegistration(user);
  await authPage.submitRegistration();
  await authPage.confirmAlert(messages.buttons.goToLogin);
  await authPage.fillLogin(user);
  await authPage.submitLogin();
}

module.exports = { registerAndLogin };
