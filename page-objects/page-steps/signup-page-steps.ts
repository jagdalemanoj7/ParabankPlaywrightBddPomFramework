import { Page } from "@playwright/test";
import signupPage from "../page-elements/signup-page-elements.json" with { type: "json" };
import { WebCommons } from "../../commons/ui/web-commons.ts";
import config from "../../config/config.json" with { type: "json" };

// This class contains all common methods and step definations related to signup on login page
export class SignUpPageSteps {
  page: Page;
  web: WebCommons;

  constructor(page: Page) {
    this.page = page;
    this.web = new WebCommons(this.page);
  }

  //Method to verify signup page is displayed
  async verifySignUpPageIsDisplayed() {
    await this.web.isElementVisible(signupPage.signupHeader, "css");
    await this.web.isElementVisible(signupPage.signupDescription, "xpath");
  }

  // verify the cookies popup page logo's are displayed
  async ProvideSignUpDetails(
    fname: string,
    lname: string,
    address: string,
    city: string,
    state: string,
    zip: string,
    phone: string,
    ssn: string,
  ) {
    await this.web.enterText(signupPage.firstNameTextBox, "css", fname);
    await this.web.enterText(signupPage.lastNameTextBox, "css", lname);
    await this.web.enterText(signupPage.addressTextBox, "css", address);
    await this.web.enterText(signupPage.cityTextBox, "css", city);
    await this.web.enterText(signupPage.stateTextBox, "css", state);
    await this.web.enterText(signupPage.zipCodeTextBox, "css", zip);
    await this.web.enterText(signupPage.phoneTextBox, "css", phone);
    await this.web.enterText(signupPage.ssnTextBox, "css", ssn);
    await this.web.enterText(
      signupPage.singupUsernameTextBox,
      "css",
      config.app.username,
    );
    await this.web.enterText(
      signupPage.singupPasswordTextBox,
      "css",
      config.app.password,
    );
    await this.web.enterText(
      signupPage.singupConfirmPasswordTextBox,
      "css",
      config.app.password,
    );
  }

  async ClickOnRegisterButton() {
    await this.web.isElementVisible(signupPage.signupHeader, "css");
    await this.web.isElementVisible(signupPage.signupDescription, "xpath");
    await this.web.click(signupPage.signupButton, "css");
  }

  /*     // verify the contents of cookies page
    async verifyCookiesPopupContent(expectedContent: string) {
        await this.web.isElementVisible(cookiesPage.cookiesContent, "xpath");
        const actualContent :string | null = await this.web.getElementText(cookiesPage.cookiesContent,"xpath");
        await this.web.compareText(actualContent, expectedContent);
    }

    // verify all the selection buttons displayed in the cookies popup.
    async verifyCookiesPageSelectionButtons() {
        await this.web.isElementVisible(cookiesPage.cookiesAllowAllButton, "xpath");
        await this.web.isElementVisible(
            cookiesPage.cookiesAllowSelectionBtton,
            "xpath",
        );
        await this.web.isElementVisible(cookiesPage.cookiesDenyButton, "xpath");
    }

    // verify show details link is displayed in the cookies popup.
    async verifyShowDetailsLink() {
        await this.web.isElementVisible(
            cookiesPage.cookiesShowDetails,
            "xpath",
        );
    }

    // click on the show details link in the cookies pop-up.
    async clickOnShowDetailsLink() {
        await this.web.click(cookiesPage.cookiesShowDetails, "xpath");
    }

    // verify the expanded view of Cookies Popup.
    async verifyExpandedViewOfCookiesPopup() {
        await this.web.isElementVisible(
            cookiesPage.cookiesDialogAbout,
            "xpath",
        );
    }

*/
 
}
