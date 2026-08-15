import { Page } from "@playwright/test";
import { WebCommons } from "../../commons/ui/web-commons.ts";
import homePage from "../page-elements/home-page-elements.json" with { type: "json" };

export class HomePageSteps {
  page: Page;
  web: WebCommons;

  constructor(page: Page) {
    this.page = page;
    this.web = new WebCommons(this.page);
  }

  // Method to verify home page is displayed or not
  async verifyHomePageIsDisplayed(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
    const elements = [
      homePage.homePageHeaderSmall,
      homePage.accServHeader,
    ];

    for (const selector of elements) {
      const locator = this.page.locator(selector);
      if (await locator.isVisible()) {
        return;
      }
    }

    throw new Error(
      "Home page was not displayed: no expected home page element is visible",
    );
  }

  async displayTotalBalance() {

  }

  // click on logout link
  async clickOnLogoutLink(): Promise<void> {
    await this.web.isElementVisible(homePage.logoutLink, "xpath")
    await this.web.click(homePage.logoutLink, "xpath");
  }

  /*  // verify BT Icon menu
    async verifyBtIconMenu(): Promise<void> {
      await this.web.isElementVisible(homePage.btMenu, "xpath");
      await this.web.isElementEnabled(homePage.btMenu, "xpath");
    }
  
    // click on BT Icon menu
    async clickOnBtIconMenu(): Promise<void> {
      await this.web.click(homePage.btMenu, "xpath");
    }
  
    // verify logout submenu
    async verifyLogoutSubMenu(): Promise<void> {
      await this.web.isElementVisible(homePage.logOutSubMenu, "getByText");
      await this.web.isElementEnabled(homePage.logOutSubMenu, "getByText");
    }
  
    // verify profile submenu
    async verifyYourProfileSubMenu(): Promise<void> {
      await this.web.isElementVisible(homePage.yourProfileSubMenu, "getByText");
      await this.web.isElementEnabled(homePage.yourProfileSubMenu, "getByText");
    }
  
    // click on your profile submenu
    async clickOnYourProfile(): Promise<void> {
      await this.web.click(homePage.yourProfileSubMenu, "getByText");
    }
  
    // verify site menu
    async verifySiteMenu(): Promise<void> {
      await this.web.isElementVisible(homePage.siteMenu, "getByText");
      await this.web.isElementEnabled(homePage.siteMenu, "getByText");
    }
  
    // click on site
    async clickOnSite(): Promise<void> {
      await this.web.click(homePage.siteMenu, "getByText");
    }
  
    // verify application hub menu
    async verifyApplicationHubMenu(): Promise<void> {
      await this.web.isElementVisible(homePage.applHubLink, "getByText");
      await this.web.isElementEnabled(homePage.applHubLink, "getByText");
    }
  
    // click on Application Hub
    async clickOnApplicationHub(): Promise<void> {
      await this.web.click(homePage.applHubLink, "getByText");
    }
  
    // verify users menu
    async verifyUsersMenu(): Promise<void> {
      await this.web.isElementVisible(homePage.usersLink, "getByText");
      await this.web.isElementEnabled(homePage.usersLink, "getByText");
    }
  
    // click on Users
    async clickOnUsers(): Promise<void> {
      await this.web.click(homePage.usersLink, "getByText");
    }
  
    // verify get a free trial button
    async verifyGetFreeTrial(): Promise<void> {
      await this.web.isElementVisible(homePage.getAfreeTrial, "xpath");
      await this.web.isElementEnabled(homePage.getAfreeTrial, "xpath");
    }
  
    // click on Get A Free Trial
    async clickOnGetFreeTrial(): Promise<void> {
      await this.web.click(homePage.getAfreeTrial, "xpath");
    } */
}
