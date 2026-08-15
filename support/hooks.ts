import { Browser, BrowserContext, chromium, firefox, Page, webkit, } from "@playwright/test";
import { Before, After, BeforeAll, AfterAll, setDefaultTimeout, } from "@cucumber/cucumber";
import CustomWorld from "./world.ts";
import config from "../config/config.json" with { type: "json" };
import { promises as fs } from "fs";
import path from "path";

let browser: Browser;
let context: BrowserContext;
let page: Page;

setDefaultTimeout(90 * 1000); // set default timeout to 90 timeout

BeforeAll(async () => {
    // Method to launch the BROWSER ENGINE before executing all the test cases
    if (config.app.channel.toLowerCase() === "msedge") {
        browser = await chromium.launch({
            headless: config.app.headless,
            channel: config.app.channel,
            args: [
                "--disable-save-password-bubble",
                "--disable-password-manager-reauthentication",
                "--disable-features=PasswordLeakDetection",
            ],
        });
    }
    // Launch the BROWSER ENGINE (firefox/webkit/chromium)
    else if (config.app.browser.toLowerCase() === "firefox") {
        browser = await firefox.launch({ headless: config.app.headless });
    } else if (config.app.browser.toLowerCase() === "webkit") {
        browser = await webkit.launch({ headless: config.app.headless });
    } else {
        browser = await chromium.launch({ headless: config.app.headless ?? false });
    }
});

Before({ tags: "@ui" }, async function (this: CustomWorld, scenario) {
    const videoDir = path.join(process.cwd(), "reports", "videos");
    await fs.mkdir(videoDir, { recursive: true });

    // Create a new BROWSER CONTEXT with video recording enabled
    context = await browser.newContext({
        // recordVideo: {
        //     dir: videoDir,
        //     size: { width: 1920, height: 1200 },
        // },
    });

    // Start Playwright Tracing for each test scenario
    // await context.tracing.start({
    //     screenshots: true,
    //     snapshots: true,
    //     sources: true,
    // });

    page = await context.newPage();
    page.setViewportSize({ width: 1920, height: 1200 });
    this.page = page;
    this.testInfo = { title: scenario.pickle.name } as any;
    this.initializePageObjects();
});

After({ tags: "@ui" }, async function (this: CustomWorld, scenario) {
    const fileName = scenario.pickle.name
        .replace(/[<>:"/\\|?*]/g, "")
        .trim();

    // 1. Capture Screenshot on Failure
    if (scenario.result?.status === "FAILED") {
        const screenshotDir = path.join(
            process.cwd(),
            "reports",
            "screenshots",
        );
        await fs.mkdir(screenshotDir, { recursive: true });
        const screenshotPath = path.join(screenshotDir, `${fileName}.png`);
        const screenshot = await page.screenshot({ path: screenshotPath });
        this.attach(screenshot, "image/png");
    }

    // 2. Stop Tracing & Save trace.zip file
    // const tracesDir = path.join(process.cwd(), "reports", "traces");
    // await fs.mkdir(tracesDir, { recursive: true });
    // await context.tracing.stop({
    //     path: path.join(tracesDir, `${fileName}-trace.zip`),
    // });

    // 3. Close Context & Save/Rename Video to Scenario Name
    // const video = page.video();
    await context.close();

    // if (video) {
    //     const videoPath = await video.path();
    //     if (videoPath) {
    //         const newVideoPath = path.join(process.cwd(), "reports", "videos", `${fileName}.webm`);
    //         await fs.rename(videoPath, newVideoPath).catch(() => {});
    //     }
    // }
});

AfterAll(async () => {
    // Method to close the browser engine after executing all the test cases
    await browser.close();
});
