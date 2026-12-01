const { BasePage } = require("./base.page");
const messages = require("../data/messages.json");

class LandingPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole("heading", {
      name: messages.headings.landing,
    });
    this.loginLink = page.locator(".hero-actions").getByRole("link", {
      name: messages.navigation.login,
    });
    this.registerLink = page.locator(".hero-actions").getByRole("link", {
      name: messages.navigation.register,
    });
  }

  async open() {
    await this.goto("index.html");
  }

  async goToLogin() {
    await this.loginLink.click();
  }

  async goToRegister() {
    await this.registerLink.click();
  }
}

module.exports = { LandingPage };
