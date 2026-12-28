import { describe, it, expect, beforeEach } from "vitest";
import {
  mountComponent,
  mockUnauthenticated,
  mockAuthenticatedUser,
  mockAdmin,
  createMockSettingsStore,
} from "../helpers";
import NavBar from "@/components/NavBar.vue";

describe("NavBar.vue", () => {
  let settingsStore;

  beforeEach(() => {
    settingsStore = createMockSettingsStore({
      commonSettings: {
        dropzone: {
          name: "Example DZ",
        },
      },
    });
  });

  it("shows login button when not authenticated", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: {
        settings: settingsStore,
      },
    });
    expect(wrapper.html()).toContain("login");
  });

  it("shows logout button when authenticated", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockAuthenticatedUser(),
      stores: {
        settings: settingsStore,
      },
    });
    expect(wrapper.html()).toContain("logout");
  });

  it("displays public menu when not authenticated", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: {
        settings: settingsStore,
      },
    });
    expect(wrapper.html()).not.toContain("profile");
  });

  it("displays profile menu when authenticated", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockAuthenticatedUser(),
      stores: {
        settings: settingsStore,
      },
    });
    expect(wrapper.html()).toContain("profile");
  });

  it("labels the menu button and the navigation for screen readers", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: { settings: settingsStore },
    });
    const navIcon = wrapper.findComponent({ name: "VAppBarNavIcon" });
    expect(navIcon.attributes("aria-label")).toBe("a11y.openMenu");
    const drawer = wrapper.findComponent({ name: "VNavigationDrawer" });
    expect(drawer.props("tag")).toBe("nav");
    expect(drawer.attributes("aria-label")).toBe("a11y.mainNav");
    expect(wrapper.findComponent({ name: "VList" }).attributes("role")).toBe(
      "none",
    );
  });

  it("uses the theme primary color for the app bar (no hard-coded red)", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: { settings: settingsStore },
    });
    expect(
      wrapper.findComponent({ name: "VAppBar" }).props("color"),
    ).toBeUndefined();
  });

  it("groups the staff entries under operations, team and account", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockAdmin(),
      stores: { settings: settingsStore },
    });
    const html = wrapper.html();
    const pos = (text) => html.indexOf(text);
    const order = [
      "nav.operations",
      "jumpday.jumpdays",
      "appointment.appointments",
      "research.research",
      "voucher.legacy-vouchers",
      "nav.team",
      "tandemmaster.tandemmaster",
      "videoflyer.videoflyer",
      "nav.account",
      "profile",
    ];
    expect(order.every((text) => pos(text) >= 0)).toBe(true);
    expect(order.map(pos)).toEqual([...order.map(pos)].sort((a, b) => a - b));
  });

  it("shows no staff groups to customers", async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: { settings: settingsStore },
    });
    expect(wrapper.html()).not.toContain("nav.operations");
    expect(wrapper.html()).not.toContain("nav.team");
    expect(wrapper.html()).not.toContain("nav.account");
  });
});
