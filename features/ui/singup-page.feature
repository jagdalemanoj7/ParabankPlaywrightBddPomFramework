@ui @signup
Feature: Parabank SignUp Page Feature
    As a user, I want to use this feature file to verify test scenarios related to signup functionality in the Parabank application
  
    Scenario: Verify the Registration of a new user functionality
        Given Provide Parabank Url
        Then  Validate Customer Login Page is Displayed
        When  User Clicks on Register Link on Login Page
        Then  Validate SignUp Page is Displayed
        When  Provide valid user details 
        And   Click Register Button
        Then  Validate Home Page is Displayed
        When  Click on Logout Link
        Then  Validate Customer Login Page is Displayed