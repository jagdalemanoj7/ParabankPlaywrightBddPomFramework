import {
  Browser,
  BrowserContext,
  chromium,
  firefox,
  Page,
  webkit,
} from "@playwright/test";
import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  setDefaultTimeout,
} from "@cucumber/cucumber";
import CustomWorld from "./world.ts";
import config from "../config/config.json" with { type: "json" };
import { promises as fs } from "fs";
import path from "path";

let browser: Browser;
let context: BrowserContext;
let page: Page;

setDefaultTimeout(90 * 1000); // set default timeout to 90 timeout

BeforeAll(async () => {
  // Method to launch the browser engine before executing all the test cases
  if (config.app.channel.toLowerCase() === "msedge") {
    browser = await chromium.launch({
      headless: config.app.headless,
      channel: config.app.channel,
      args:[
        "--disable-save-password-bubble",
        "--disable-password-manager-reauthentication",
        "--disable-features=PasswordLeakDetection"
      ]
    });
  }
  // Launch the browser engine (msedge) & channel: 'msedge' is used to launch Microsoft Edge browser)
  else if (config.app.browser.toLowerCase() === "firefox") {
    browser = await firefox.launch({ headless: config.app.headless }); // Launch the browser engine (firefox)
  } else if (config.app.browser.toLowerCase() === "webkit") {
    browser = await webkit.launch({ headless: config.app.headless }); // Launch the browser engine (webkit)
  } else {
    browser = await chromium.launch({ headless: false }); // Launch the browser engine (chromium)
  }
});

Before({ tags: "@ui" }, async function (this: CustomWorld) {
  // Method to create a new browser context and page for each test case
  context = await browser.newContext(); // Create a new browser context (kind of incognito)
  page = await context.newPage(); // Create a new page in the context
  this.page = page; // Assign the page to the world context for use in step defination
  this.initializePageObjects(); // Initialize page object for the current scenario and provide browser details
});

After({ tags: "@ui" }, async (scenario) => {
  // Method to take screenshot if test case failed and close browser context
  // after executing each test case
  if (scenario.result?.status === "FAILED") {
    // capture and attach screenshot if the scenario failed
    const screenshotDir = path.join(process.cwd(), "reports", "screenshots");
    await fs.mkdir(screenshotDir, { recursive: true });
    const fileName = scenario.pickle.name.replace(/[<>:"/\\|?*]/g, "").trim();
    await page.screenshot({
      path: path.join(screenshotDir, `${fileName}.png`),
    });
  }
  await context.close(); // close the browser context and all the pages within it
});

AfterAll(async () => {
  // Method to close the browser engine after executing all the test cases
  await browser.close(); // close the browser engine
});
