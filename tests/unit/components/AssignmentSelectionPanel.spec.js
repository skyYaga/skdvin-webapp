import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockAdmin } from "../helpers";
import AssignmentSelectionPanel from "@/components/AssignmentSelectionPanel.vue";

const defaultAssignment = () => ({
  assigned: false,
  allday: false,
  from: null,
  to: null,
  note: "",
});

describe("AssignmentSelectionPanel.vue", () => {
  it("renders a form", async () => {
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment: defaultAssignment(),
        day: "2026-03-15",
        selfAssign: false,
        selfAssignmentMode: "",
      },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("form");
  });

  it("isEditable is true when selfAssign is false", async () => {
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment: defaultAssignment(),
        day: "2026-03-15",
        selfAssign: false,
        selfAssignmentMode: "",
      },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.isEditable).toBe(true);
  });

  it("isEditable is true when selfAssign and mode is WRITE_DELETE", async () => {
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment: defaultAssignment(),
        day: "2026-03-15",
        selfAssign: true,
        selfAssignmentMode: "WRITE_DELETE",
      },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.isEditable).toBe(true);
  });

  it("isEditable is false when selfAssign and not initially assigned with NODELETE mode", async () => {
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment: { ...defaultAssignment(), assigned: true },
        day: "2026-03-15",
        selfAssign: true,
        selfAssignmentMode: "NODELETE",
      },
      auth: mockAdmin(),
    });
    await flushPromises();
    // initiallyAssigned was true → NODELETE means not editable
    expect(wrapper.vm.isEditable).toBe(false);
  });

  it("isEditable is true when selfAssign, NODELETE, and not initially assigned", async () => {
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment: defaultAssignment(), // assigned: false
        day: "2026-03-15",
        selfAssign: true,
        selfAssignmentMode: "NODELETE",
      },
      auth: mockAdmin(),
    });
    await flushPromises();
    // initiallyAssigned was false → still can assign
    expect(wrapper.vm.isEditable).toBe(true);
  });

  it("emits update-assignment when updateAssignment is called", async () => {
    const assignment = defaultAssignment();
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment,
        day: "2026-03-15",
        selfAssign: false,
        selfAssignmentMode: "",
      },
      auth: mockAdmin(),
    });
    wrapper.vm.updateAssignment("assigned", true);
    expect(wrapper.emitted("update-assignment")).toBeTruthy();
    const [day, updatedAssignment] = wrapper.emitted("update-assignment")[0];
    expect(day).toBe("2026-03-15");
    expect(updatedAssignment.assigned).toBe(true);
  });

  it("clears from/to when allday is set", async () => {
    const assignment = {
      ...defaultAssignment(),
      assigned: true,
      from: "09:00",
      to: "17:00",
    };
    const wrapper = await mountComponent(AssignmentSelectionPanel, {
      props: {
        assignment,
        day: "2026-03-15",
        selfAssign: false,
        selfAssignmentMode: "",
      },
      auth: mockAdmin(),
    });
    wrapper.vm.updateAssignment("allday", true);
    const emitted = wrapper.emitted("update-assignment")[0];
    const updatedAssignment = emitted[1];
    expect(updatedAssignment.allday).toBe(true);
    expect(updatedAssignment.from).toBe(null);
    expect(updatedAssignment.to).toBe(null);
  });
});
