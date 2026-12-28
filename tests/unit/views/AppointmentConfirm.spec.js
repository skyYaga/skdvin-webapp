import { describe, it, expect } from "vitest";
import { mountComponent, mockErrorRoute } from "../helpers";
import AppointmentConfirm from "@/views/AppointmentConfirm.vue";

const resultPage = (wrapper) => wrapper.findComponent({ name: "ResultPage" });

describe("AppointmentConfirm.vue", () => {
  it("tells customers to check their email (and spam folder)", async () => {
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: { path: "/confirm" },
    });
    expect(resultPage(wrapper).props()).toMatchObject({
      type: "info",
      title: "almostdone",
    });
    expect(wrapper.html()).toContain("appointment.confirmation.message");
    expect(wrapper.html()).toContain("result.spamHint");
  });

  it("confirms staff bookings without the email step", async () => {
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: { path: "/confirm", query: { noemail: "true" } },
    });
    expect(resultPage(wrapper).props()).toMatchObject({
      type: "success",
      title: "appointment.booking.success",
    });
    expect(wrapper.html()).not.toContain("result.spamHint");
  });

  it("treats noemail=false as a customer booking", async () => {
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: { path: "/confirm", query: { noemail: "false" } },
    });
    expect(resultPage(wrapper).props("title")).toBe("almostdone");
  });

  it("still shows legacy error links with the message", async () => {
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: mockErrorRoute("Slot taken"),
    });
    expect(resultPage(wrapper).props()).toMatchObject({
      type: "error",
      title: "error.occurred",
    });
    expect(wrapper.text()).toContain("Slot taken");
  });
});
