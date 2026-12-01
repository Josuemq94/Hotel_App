const { BasePage } = require("./base.page");
const messages = require("../data/messages.json");

class AuthPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginHeading = page.getByRole("heading", { name: messages.headings.login });
    this.registerHeading = page.getByRole("heading", { name: messages.headings.register });
    this.loginEmail = page.locator("#login-email");
    this.loginPassword = page.locator("#login-password");
    this.loginSubmit = page.locator("#login-form").getByRole("button", {
      name: messages.navigation.login,
    });
    this.registerName = page.locator("#register-name");
    this.registerEmail = page.locator("#register-email");
    this.registerPassword = page.locator("#register-password");
    this.registerSubmit = page.locator("#register-form").getByRole("button", {
      name: messages.navigation.createAccount,
    });
    this.registerNavigationLink = page.getByRole("link", {
      name: messages.navigation.registerLink,
    });
  }

  async openLogin() {
    await this.goto("login.html");
  }

  async openRegistration() {
    await this.goto("register.html");
  }

  async goToRegister() {
    await this.registerNavigationLink.click();
  }

  registrationField(name) {
    const fields = {
      email: this.registerEmail,
      password: this.registerPassword,
    };
    if (!fields[name]) throw new Error(`Campo de registro desconocido: ${name}`);
    return fields[name];
  }

  async fillRegistration({ name, email, password }) {
    await this.registerName.fill(name);
    await this.registerEmail.fill(email);
    await this.registerPassword.fill(password);
  }

  async submitRegistration() {
    await this.registerSubmit.click();
  }

  async fillLogin({ email, password }) {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
  }

  async submitLogin() {
    await this.loginSubmit.click();
  }

  loginField(name) {
    const fields = {
      email: this.loginEmail,
      password: this.loginPassword,
    };
    if (!fields[name]) throw new Error(`Campo de inicio de sesión desconocido: ${name}`);
    return fields[name];
  }
}

module.exports = { AuthPage };
