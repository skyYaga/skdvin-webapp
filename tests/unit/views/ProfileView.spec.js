import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  mockTandemmaster,
  mockVideoflyer,
  mockAuthenticatedUser,
  createMockSettingsStore,
  createMockTandemmasterStore,
  createMockVideoflyerStore,
} from "../helpers";
import ProfileView from "@/views/ProfileView.vue";

vi.mock("@/shared/tandemmaster-service", () => ({
  tandemmasterService: {
    getMeTandemmaster: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
    updateMeTandemmasterAssigments: vi
      .fn()
      .mockResolvedValue({ success: true }),
    getTandemmasterDetails: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
    updateTandemmasterAssigments: vi.fn().mockResolvedValue({ success: true }),
  },
}));

vi.mock("@/shared/videoflyer-service", () => ({
  videoflyerService: {
    getMeVideoflyer: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    updateMeVideoflyerAssigments: vi.fn().mockResolvedValue({ success: true }),
    getVideoflyerDetails: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
    updateVideoflyerAssigments: vi.fn().mockResolvedValue({ success: true }),
  },
}));

vi.mock("@/shared/settings-service", () => ({
  settingsService: {
    getCommonSettings: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
  },
}));

const defaultStores = () => ({
  settings: createMockSettingsStore(),
  tandemmaster: createMockTandemmasterStore(),
  videoflyer: createMockVideoflyerStore(),
});

describe("ProfileView.vue", () => {
  it("displays user email from auth", async () => {
    const wrapper = await mountComponent(ProfileView, {
      auth: mockAdmin(),
      stores: defaultStores(),
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "PageHeader" }).props()).toMatchObject(
      {
        title: "profile",
        subtitle: "admin@example.com",
      },
    );
  });

  it("shows roles list", async () => {
    const wrapper = await mountComponent(ProfileView, {
      auth: mockAdmin(),
      stores: defaultStores(),
    });
    await flushPromises();
    expect(wrapper.html()).toContain("roles");
  });

  it("shows TandemmasterAssignPanel for tandemmaster users", async () => {
    const wrapper = await mountComponent(ProfileView, {
      auth: mockTandemmaster(),
      stores: defaultStores(),
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "TandemmasterAssignPanel" }).exists(),
    ).toBe(true);
  });

  it("does not show TandemmasterAssignPanel for non-tandemmaster users", async () => {
    const wrapper = await mountComponent(ProfileView, {
      auth: mockAuthenticatedUser(),
      stores: defaultStores(),
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "TandemmasterAssignPanel" }).exists(),
    ).toBe(false);
  });

  it("shows VideoflyerAssignPanel for videoflyer users", async () => {
    const wrapper = await mountComponent(ProfileView, {
      auth: mockVideoflyer(),
      stores: defaultStores(),
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "VideoflyerAssignPanel" }).exists(),
    ).toBe(true);
  });

  it("does not show VideoflyerAssignPanel for non-videoflyer users", async () => {
    const wrapper = await mountComponent(ProfileView, {
      auth: mockAuthenticatedUser(),
      stores: defaultStores(),
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "VideoflyerAssignPanel" }).exists(),
    ).toBe(false);
  });
});
