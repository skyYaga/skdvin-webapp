import { describe, it, expect, vi, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: { updateAppointmentState: vi.fn() },
}));

const load = async () => {
  const { useAppointmentsStore } = await import("@/stores/appointments");
  const { appointmentService } = await import("@/shared/appointment-service");
  return { store: useAppointmentsStore(), service: appointmentService };
};

describe("appointments store: updateAppointmentState", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("shows the new state at once and keeps it on success", async () => {
    const { store, service } = await load();
    store.appointments = [{ appointmentId: 1, state: "CONFIRMED" }];
    let resolve;
    service.updateAppointmentState.mockReturnValueOnce(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const pending = store.updateAppointmentState(
      1,
      { state: "ACTIVE" },
      "token",
    );
    expect(store.appointments[0].state).toBe("ACTIVE");
    resolve("");
    expect(await pending).toBe("");
    expect(store.appointments[0].state).toBe("ACTIVE");
  });

  it("goes back to the previous state and returns the error on failure", async () => {
    const { store, service } = await load();
    store.appointments = [{ appointmentId: 1, state: "CONFIRMED" }];
    const error = new Error("forbidden");
    service.updateAppointmentState.mockResolvedValueOnce(error);
    expect(
      await store.updateAppointmentState(1, { state: "DONE" }, "token"),
    ).toBe(error);
    expect(store.appointments[0].state).toBe("CONFIRMED");
  });
});
