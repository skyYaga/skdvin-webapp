import { describe, it, expect, vi, afterEach } from "vitest";
import { useNotify } from "@/composables/useNotify";

describe("useNotify", () => {
  const notify = useNotify();
  afterEach(() => notify.close());

  it("success shows a green message that closes by itself", () => {
    notify.success("Saved");
    expect(notify.state).toMatchObject({
      show: true,
      text: "Saved",
      color: "success",
      timeout: 5000,
      action: null,
    });
  });

  it("errors stay until dismissed", () => {
    notify.error("Failed");
    expect(notify.state).toMatchObject({
      show: true,
      color: "error",
      timeout: -1,
    });
  });

  it("shares one state between all callers", () => {
    useNotify().info("Hello");
    expect(notify.state.text).toBe("Hello");
  });

  it("runs the action once and closes", () => {
    const handler = vi.fn();
    notify.info("Removed", { action: { label: "Undo", handler } });
    notify.runAction();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(notify.state.show).toBe(false);
  });

  it("the state cannot be changed from outside", () => {
    notify.state.show = true;
    expect(notify.state.show).toBe(false);
  });
});
