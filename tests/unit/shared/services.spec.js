import { describe, it, expect, vi, beforeEach } from "vitest";

// Only a default export, like axios 1.x's ESM build in the browser: a service
// that uses `import * as axios` gets `axios.get === undefined` and fails here.
vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

import axios from "axios";
import { appointmentService } from "@/shared/appointment-service";
import { jumpdayService } from "@/shared/jumpday-service";
import { settingsService } from "@/shared/settings-service";
import { tandemmasterService } from "@/shared/tandemmaster-service";
import { videoflyerService } from "@/shared/videoflyer-service";
import { userService } from "@/shared/user-service";
import { legacyVoucherService } from "@/shared/legacy-voucher-service";

// What axios 1.x rejects with when the request never gets a response
const networkError = () =>
  Object.assign(new Error("Network Error"), { code: "ERR_NETWORK" });
const httpError = (status, data = {}) =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    response: { status, data },
  });

beforeEach(() => {
  vi.clearAllMocks();
});

describe("services use the default axios export", () => {
  it.each([
    ["appointment", appointmentService],
    ["jumpday", jumpdayService],
    ["settings", settingsService],
    ["tandemmaster", tandemmasterService],
    ["videoflyer", videoflyerService],
    ["user", userService],
    ["legacy-voucher", legacyVoucherService],
  ])("%s service is loaded and exposes functions", (_name, service) => {
    const fns = Object.values(service);
    expect(fns.length).toBeGreaterThan(0);
    fns.forEach((fn) => expect(typeof fn).toBe("function"));
  });

  it("sends the GET through axios.get with token and params", async () => {
    axios.get.mockResolvedValue({
      status: 200,
      data: { success: true, payload: [{ date: "2027-05-01" }] },
    });
    const result = await jumpdayService.getJumpdays("2027-05", "tok");
    expect(result).toEqual([{ date: "2027-05-01" }]);
    expect(axios.get).toHaveBeenCalledWith("/api/jumpday", {
      headers: { Authorization: "Bearer tok" },
      params: { month: "2027-05" },
    });
  });
});

describe("jumpdayService.getJumpdays errors", () => {
  it("returns 403 when access is denied", async () => {
    axios.get.mockRejectedValue(httpError(403));
    expect(await jumpdayService.getJumpdays("2027-05", "tok")).toBe(403);
  });

  it("returns an empty list on a network error instead of throwing", async () => {
    axios.get.mockRejectedValue(networkError());
    expect(await jumpdayService.getJumpdays("2027-05", "tok")).toEqual([]);
  });
});

describe("appointmentService.getAppointments errors", () => {
  it("returns 403 when access is denied", async () => {
    axios.get.mockRejectedValue(httpError(403));
    expect(await appointmentService.getAppointments("2027-05-01", "tok")).toBe(
      403,
    );
  });

  it("returns an empty list on a network error instead of throwing", async () => {
    axios.get.mockRejectedValue(networkError());
    expect(
      await appointmentService.getAppointments("2027-05-01", "tok"),
    ).toEqual([]);
  });
});

describe("appointmentService.verifyAppointment", () => {
  it("returns an empty string when verified", async () => {
    axios.get.mockResolvedValue({ status: 200, data: { success: true } });
    expect(await appointmentService.verifyAppointment(1, "abc", "de")).toBe("");
    expect(axios.get).toHaveBeenCalledWith("/api/appointment/1/confirm/abc", {
      headers: { "Accept-Language": "de" },
    });
  });

  it("returns the backend message when verification fails", async () => {
    axios.get.mockRejectedValue(httpError(400, { message: "Token expired" }));
    expect(await appointmentService.verifyAppointment(1, "abc", "de")).toBe(
      "Token expired",
    );
  });

  it("returns null (not verified) on a network error instead of throwing", async () => {
    axios.get.mockRejectedValue(networkError());
    expect(
      await appointmentService.verifyAppointment(1, "abc", "de"),
    ).toBeNull();
  });
});

describe("appointmentService.getAppointment errors", () => {
  it("returns 403 when access is denied", async () => {
    axios.get.mockRejectedValue(httpError(403));
    expect(await appointmentService.getAppointment(7, "tok")).toBe(403);
  });
});

describe("write calls report errors through the response handler", () => {
  it("uses the backend message", async () => {
    axios.post.mockRejectedValue(httpError(400, { message: "Date exists" }));
    const result = await jumpdayService.addJumpday(
      { date: "2027-05-01", jumping: true, slots: [] },
      "tok",
    );
    expect(result).toEqual({ success: false, message: "Date exists" });
  });

  it("does not throw on a network error", async () => {
    const error = networkError();
    axios.post.mockRejectedValue(error);
    const result = await jumpdayService.addJumpday(
      { date: "2027-05-01", jumping: true, slots: [] },
      "tok",
    );
    expect(result).toEqual({ success: false, message: error });
  });
});
