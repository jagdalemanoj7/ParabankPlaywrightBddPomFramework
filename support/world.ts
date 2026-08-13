/** World : World is a class provided by the cucumber.js file that represents the context
 *          in which your step definations are executed,
 *  IWorldOptions : Interface used to provide different types of options to the world file,
 *  setWorldConstructor : Function used to set a custom world constructor for the cucumber.
 */

import { World, IWorldOptions, setWorldConstructor } from "@cucumber/cucumber";
import { Page } from "@playwright/test";
import { SigInPageSteps } from "../page-objects/page-steps/signin-page-steps.ts";
import { SignUpPageSteps } from "../page-objects/page-steps/signup-page-steps.ts";
import { HomePageSteps } from "../page-objects/page-steps/home-page-steps.ts";
import { TestInfo } from "@playwright/test";

class CustomWorld extends World {
  page!: Page;
  signinPageSteps!: SigInPageSteps;
  homePageSteps!: HomePageSteps;
  signupPageSteps!: SignUpPageSteps;
  testInfo! : TestInfo

  constructor(options: IWorldOptions) {
    super(options);
  }

  initializePageObjects() {
    this.signinPageSteps = new SigInPageSteps(this.page);
    this.signupPageSteps = new SignUpPageSteps(this.page);
    this.homePageSteps = new HomePageSteps(this.page);
  }
}
export default CustomWorld;
setWorldConstructor(CustomWorld);
