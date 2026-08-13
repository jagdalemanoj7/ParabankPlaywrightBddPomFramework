import { Page } from "@playwright/test";
import signinPage from "../page-elements/signin-page-elements.json" with { type: "json" };
import { WebCommons } from "../../commons/ui/web-commons.ts";
import config from "../../config/config.json" with { type: "json" };

// This class will contain all the common methods or step definitions related to the login page of the application.
export class SigInPageSteps {
  page: Page;
  web: WebCommons;

  constructor(page: Page) {
    this.page = page;
    this.web = new WebCommons(this.page);
  }

  // Method to launch the application
  async navigateToParabank(): Promise<void> {
    await this.web.launchApplication(config.app.url, config.app.title);
  }

  // verify login page is displayed
  async verifyLoginPageIsDisplayed(): Promise<void> {
    await this.web.isElementVisible(signinPage.paraBankLogo, "css");
    await this.web.isElementEnabled(signinPage.paraBankCaption, "css");
    await this.web.isElementVisible(signinPage.customerLoginHeader, "css");
  }

  // provide credentials
  async provideCredentials(username: string, password?: string): Promise<void> {
    await this.web.enterText(
      signinPage.loginUsernameTextBox,
      "css",
      username || config.app.username,
      "textbox",
    );
    if (password !== undefined) {
      await this.web.enterText(
        signinPage.loginPasswordTextBox,
        "css",
        password,
        "textbox",
      );
    }
    console.log(`Provided credentials: ${username} and ${password}`);
  }

  // click on login
  async clickOnLoginButton(): Promise<void> {
    await this.web.isElementVisible(signinPage.loginButton, "css");
    await this.web.isElementEnabled(signinPage.loginButton, "css");
    await this.web.click(signinPage.loginButton, "css");
  }

  async clickOnRegisterLink(): Promise<void> {
    await this.web.isElementVisible(signinPage.registerLink, "xpath");
    await this.web.isElementEnabled(signinPage.registerLink, "xpath");
    await this.web.click(signinPage.registerLink, "xpath");
  }

  /*   // verify forgot password link is displayed
  async verifyForgotPasswordLinkIsDisplayed(): Promise<void> {
    await this.web.isElementVisible(loginPage.forgotPasswordLink, "getByText");
  }

  // click on the forgot password link
  async clickOnForgotPasswordLink(): Promise<void> {
    await this.web.click(loginPage.forgotPasswordLink, "getByText");
  }

  // verify forgot password confirmation message
  async verifyForgotPasswordConfirmationMessage(): Promise<void> {
    await this.web.isElementVisible(
      loginPage.forgotPasswordConfirmationMessage,
      "getByText",
    );
  }

  // verify social media login icons
  async verifySocialMediaLoginIcons(): Promise<void> {
    await this.web.isElementVisible(loginPage.linkedInIcon, "xpath");
    await this.web.isElementVisible(loginPage.googleIcon, "xpath");
  }

  // verify login error message
  async verifyLoginErrorMessage(): Promise<void> {
    await this.web.isElementVisible(
      loginPage.loginErrorMessage.trim(),
      "getByText",
    );
  }

  // verify the sign up link is displayed on the login page
  async verifySignUpLinkIsDisplayed(): Promise<void> {
    await this.web.isElementVisible(loginPage.signUpButton, "xpath");
  } */

  // verify user is logged out successfully
  async verifyUserIsLoggedOut(): Promise<void> {
    await this.web.isElementVisible(signinPage.paraBankLogo, "css");
    await this.web.isElementEnabled(signinPage.paraBankCaption, "css");
    await this.web.isElementVisible(signinPage.customerLoginHeader, "css");
  }
}
