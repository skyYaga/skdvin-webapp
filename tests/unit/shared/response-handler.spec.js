import { describe, it, expect } from "vitest";
import { responseHandler } from "@/shared/response-handler";

describe("responseHandler.handleError", () => {
  it("uses the backend message when the response has one", () => {
    const error = { response: { status: 400, data: { message: "Slot full" } } };
    expect(responseHandler.handleError(error)).toEqual({
      success: false,
      message: "Slot full",
    });
  });

  it("keeps the error itself when there is no response (network error)", () => {
    const error = new Error("Network Error");
    const result = responseHandler.handleError(error);
    expect(result.success).toBe(false);
    expect(result.message).toBe(error);
  });
});

describe("responseHandler.handleResponse", () => {
  it("returns the data for the expected status and success", () => {
    const data = { success: true, payload: { id: 1 } };
    expect(responseHandler.handleResponse({ status: 201, data }, 201)).toBe(
      data,
    );
  });

  it("throws on an unexpected status", () => {
    expect(() =>
      responseHandler.handleResponse(
        { status: 200, data: { success: true, message: "odd" } },
        201,
      ),
    ).toThrow("odd");
  });

  it("throws when the backend reports no success", () => {
    expect(() =>
      responseHandler.handleResponse(
        { status: 200, data: { success: false, message: "nope" } },
        200,
      ),
    ).toThrow("nope");
  });
});

describe("responseHandler.handleNoContent", () => {
  it("accepts 204 and throws otherwise", () => {
    expect(responseHandler.handleNoContent({ status: 204, data: "" })).toBe("");
    expect(() =>
      responseHandler.handleNoContent({ status: 200, data: { message: "x" } }),
    ).toThrow("x");
  });
});
