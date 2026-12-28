import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import AvailableTandemmasterPanel from "@/components/AvailableTandemmasterPanel.vue";

const createMockTandemmasterAssignment = (overrides = {}) => ({
  flyer: {
    id: 1,
    firstName: "Max",
    lastName: "Mustermann",
    handcam: true,
  },
  assigned: true,
  allday: false,
  from: "09:00",
  to: "17:00",
  note: "",
  ...overrides,
});

describe("AvailableTandemmasterPanel.vue", () => {
  it("renders available tandemmaster heading", async () => {
    const wrapper = await mountComponent(AvailableTandemmasterPanel, {
      props: { tandemmasters: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("tandemmaster.available");
  });

  it("renders tandemmaster names when provided", async () => {
    const tandemmasters = [createMockTandemmasterAssignment()];
    const wrapper = await mountComponent(AvailableTandemmasterPanel, {
      props: { tandemmasters },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("Max");
    expect(wrapper.html()).toContain("Mustermann");
  });

  it("renders time columns", async () => {
    const wrapper = await mountComponent(AvailableTandemmasterPanel, {
      props: { tandemmasters: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("from");
    expect(wrapper.html()).toContain("to");
  });

  it("renders note column header", async () => {
    const wrapper = await mountComponent(AvailableTandemmasterPanel, {
      props: { tandemmasters: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("note");
  });

  it("renders from/to times for assigned tandemmaster", async () => {
    const tandemmasters = [
      createMockTandemmasterAssignment({ from: "08:00", to: "16:00" }),
    ];
    const wrapper = await mountComponent(AvailableTandemmasterPanel, {
      props: { tandemmasters },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("08:00");
    expect(wrapper.html()).toContain("16:00");
  });
});
