import { Page, Locator, expect } from "@playwright/test";

export class WebCommons {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Common method to generate WebElement from the locator
  async element(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<Locator> {
    switch (locatorType) {
      case "css":
      case "xpath":
        return this.page.locator(locator);
        break;
      case "getByText":
        return this.page.getByText(locator);
        break;
      case "getByLabel":
        return this.page.getByLabel(locator);
        break;
      case "getByPlaceholder":
        return this.page.getByPlaceholder(locator);
        break;
      case "getByAltText":
        return this.page.getByAltText(locator);
        break;
      case "getByTitle":
        return this.page.getByTitle(locator);
        break;
      case "getByRole":
        return this.page.getByRole(role, { name: locator });
        break;

      default:
        throw new Error(`Invalid locator Type: ${locatorType}`);
    }
  }

  // Common method to launch the application
  async launchApplication(url: string, title: string): Promise<void> {
    await this.page.goto(url);
    if (title) await expect(this.page).toHaveTitle(title);
  }

  // Scroll to specified element
  async scrollToElement(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await element.scrollIntoViewIfNeeded({ timeout: 40000 });
  }

  // Click to element
  async click(locator: string, locatorType: string, role?: any): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.click();
  }

  // Double Click
  async doubleClick(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.dblclick();
  }

  // Right click
  async rightClick(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.click({ button: "right" });
  }

  // Hover on an element
  async hoverElement(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.hover();
  }

  // Force Click to element
  async forceClick(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.click({ force: true });
  }

  // Clear to element
  async clearText(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.clear();
  }

  // Type text into the textbox element
  async enterText(
    locator: string,
    locatorType: string,
    text: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.fill(text);
  }

  // get the text provided in the textbox
  async getText(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<string> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    return await element.inputValue();
  }

  // Press key on an element
  async pressKey(
    locator: string,
    locatorType: string,
    key: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.press(key);
  }

  // Select option from dropdown
  async selectOption(
    locator: string,
    locatorType: string,
    option: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.selectOption(option);
  }

  // get the text from element using textContent() method
  async getElementText(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<string | null> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    return await element.textContent();
  }

  // get the text from element using innerText() method
  async getElementInnerText(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<string | null> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    return await element.innerText();
  }

  // Get element attribute
  async getElementAttribute(
    locator: string,
    locatorType: string,
    attribute: string,
    role?: any,
  ): Promise<string | null> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    return await element.getAttribute(attribute);
  }

  // Upload an element
  async uploadFile(
    locator: string,
    locatorType: string,
    filePath: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await this.scrollToElement(locator, locatorType, role);
    await element.setInputFiles(filePath);
  }

  // Verify element having text value
  async verifyElementText(
    locator: string,
    locatorType: string,
    expectedText: string,
    role?: any,
  ) {
    const element = await this.element(locator, locatorType, role);
    await expect(element).toHaveText(expectedText);
  }

  // Check if an element is visible
  async isElementVisible(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await expect(element).toBeVisible({ timeout: 30000 });
  }

  // Check if an element is enabled
  async isElementEnabled(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await expect(element).toBeEnabled();
  }

  // Check if an element is hidden
  async isElementHidden(
    locator: string,
    locatorType: string,
    role?: any,
  ): Promise<void> {
    const element = await this.element(locator, locatorType, role);
    await expect(element).toBeHidden();
  }

  // Handle alert pop-up
  async handleAlert(
    action: "accept" | "dismiss",
    textToEnter?: string,
  ): Promise<void> {
    this.page.on("dialog", async (dialog) => {
      if (action === "accept") {
        await dialog.accept(textToEnter);
      } else {
        await dialog.dismiss();
      }
    });
  }

  // Take screenshot of the page
  async takeScreenshot(path: string): Promise<void> {
    await this.page.screenshot({ path });
  }

  // Compare text values
  async compareText(actual: string | null, expected: string) {
    if (!actual?.includes(expected)) {
      throw new Error(`Expected Value is ${expected} , But found ${actual}`);
    }
  }

  // verify expected value contains actual value
  async verifyValueContains(actual: string | null, expected: string) {
    await expect(actual).toContain(expect);
  }
}
