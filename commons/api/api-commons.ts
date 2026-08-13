import { expect, request } from "@playwright/test";
import config from "../../config/config.json" assert { type: "json" };

export class APICommons {
  private requestContext: any;
  private response: any;

  // method to create request context i.e. adding Base URL, headers, authentication details before sending the request
  async initialiseRequestContext() {
    this.requestContext = await request.newContext({
      baseURL: config.api.base_url,
      extraHTTPHeaders: {
        accept: "application/vnd.github+json",
        Authorization: config.api.bearer_token,
      },
    });
  }

  // Common method to send a request and get the response
  async getResponse(requestType: string, endpoint: string, payload?: any) {
    switch (requestType.toLowerCase()) {
      case "get":
        this.response = await this.requestContext.get(endpoint);
        break;
      case "post":
        this.response = await this.requestContext.post(endpoint, {
          data: payload,
        });
        break;
      case "put":
        this.response = await this.requestContext.put(endpoint, {
          data: payload,
        });
        break;
      case "patch":
        this.response = await this.requestContext.patch(endpoint, {
          data: payload,
        });
        break;
      case "delete":
        this.response = await this.requestContext.delete(endpoint);
        break;
      default:
        throw new Error(`Unsupported Request Type: ${requestType}`);
    }

    // wait for 2000 milliseconds before sending next api request
    await new Promise((resolve) => setTimeout(resolve, 2000));
    /* if(requestType.toLowerCase()!== 'delete'){
            console.log(await this.response.json())
        } */

    /*  if(!requestType.toLowerCase().match('delete')){
            console.log(await this.response.json())
        } */

    return this.response;
  }

  // method to validate the status code
  async validateStatusCode(expectedStatusCode: number) {
    const actualStatusCode = await this.response.status();
    expect(actualStatusCode).toBe(expectedStatusCode);
  }

  // validate the status message
  async validateStatusMessage(expectedStatusMessage: string) {
    const actualStatusMessage = await this.response.statusText();
    expect(actualStatusMessage).toBe(expectedStatusMessage);
  }

  // validate response body
  async validateResponseBody(key: string, expectedValue: any) {
    const responseBody = await this.response.json();
    const actualValue = responseBody[key.toLowerCase()];
    expect(actualValue).toBe(expectedValue);
  }

  // validate response headers
  async validateResponseHeader(headerKey: string, expectedHeaderValue: string) {
    const responseHeaders = await this.response.headers();
    const actualHeaderValue = responseHeaders[headerKey.toLowerCase()];
    expect(actualHeaderValue).toBe(expectedHeaderValue);
  }

  // validate the schema of response body
  async validateResponseSchema(key: string, expectedType: string) {
    const responseBody = await this.response.json();
    const actualValue = responseBody[key.toLowerCase()];
    const actualType = typeof actualValue;
    expect(actualType).toBe(expectedType);
  }

  // validate response cookies
  async validateResponseCookies(
    cookieName: string,
    expectedCookieValue: string,
  ) {
    const cookies = await this.response.cookies();
    const actualCookieValue = cookies[cookieName.toLowerCase()];
    expect(actualCookieValue).toBe(expectedCookieValue);
  }
}
