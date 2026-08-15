import { Given, When, Then } from "@cucumber/cucumber";
import CustomWorld from "../../support/world.ts";
import data from "../../testdata/ui/data.json" with { type: "json" };

let testData: any;

Given("Provide Parabank Url", async function (this: CustomWorld) {
    await this.signinPageSteps.navigateToParabank();
});

Then(
    "Validate Customer Login Page is Displayed",
    async function (this: CustomWorld) {
        await this.signinPageSteps.verifyLoginPageIsDisplayed();
    },
);

When(
    "User Clicks on Register Link on Login Page",
    async function (this: CustomWorld) {
        await this.signinPageSteps.clickOnRegisterLink();
    },
);

Then("Validate SignUp Page is Displayed", async function (this: CustomWorld) {
    await this.signupPageSteps.verifySignUpPageIsDisplayed();
});

When("Provide valid user details", async function (this: CustomWorld) {
    testData = data[this.testInfo?.title as keyof typeof data]; //|| data["Provide valid user details"
    await this.signupPageSteps.ProvideSignUpDetails(
        testData["firstname"],
        testData["lastname"],
        testData["address"],
        testData["city"],
        testData["state"],
        testData["zip"],
        testData["phone"],
        testData["ssn"],
    );
});

When("Click Register Button", async function (this: CustomWorld) {
    await this.signupPageSteps.ClickOnRegisterButton();
});

Then("Validate Home Page is Displayed", async function (this: CustomWorld) {
    await this.homePageSteps.verifyHomePageIsDisplayed();
});

When("Click on Logout Link", async function (this: CustomWorld) {
    await this.homePageSteps.clickOnLogoutLink();
});
