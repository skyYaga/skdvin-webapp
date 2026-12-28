import { describe, it, expect, afterEach } from "vitest";
import { mountComponent } from "../helpers";
import AppSnackbar from "@/components/AppSnackbar.vue";
import { useNotify } from "@/composables/useNotify";

const stubs = {
  "v-snackbar": {
    template: '<div><slot /><slot name="actions" /></div>',
    props: ["modelValue", "color", "timeout"],
  },
};

describe("AppSnackbar.vue", () => {
  const notify = useNotify();
  afterEach(() => notify.close());

  it("shows the current message with its colour", async () => {
    notify.success("Saved");
    const wrapper = await mountComponent(AppSnackbar, { stubs });
    const bar = wrapper.findComponent(stubs["v-snackbar"]);
    expect(bar.props()).toMatchObject({
      modelValue: true,
      color: "success",
      timeout: 5000,
    });
    expect(wrapper.find('[role="status"]').text()).toBe("Saved");
  });

  it("announces errors as alerts", async () => {
    notify.error("Failed");
    const wrapper = await mountComponent(AppSnackbar, { stubs });
    expect(wrapper.find('[role="alert"]').text()).toBe("Failed");
  });

  it("renders the action button and runs it", async () => {
    let undone = false;
    notify.info("Removed", {
      action: {
        label: "Undo",
        handler: () => {
          undone = true;
        },
      },
    });
    const wrapper = await mountComponent(AppSnackbar, { stubs });
    const undo = wrapper
      .findAllComponents({ name: "VBtn" })
      .find((b) => b.text() === "Undo");
    await undo.trigger("click");
    expect(undone).toBe(true);
    expect(notify.state.show).toBe(false);
  });
});
