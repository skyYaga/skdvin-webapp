import {
  isStaleChunkError,
  reloadForStaleChunk,
} from "@/shared/stale-chunk.js";

describe("isStaleChunkError", () => {
  it.each([
    // Chrome, Firefox, Safari, Vite's CSS preload
    "Failed to fetch dynamically imported module: https://x/assets/FaqView-abc.js",
    "error loading dynamically imported module: https://x/assets/FaqView-abc.js",
    "Importing a module script failed.",
    "Unable to preload CSS for /assets/AppointmentsView-abc.css",
    // webpack (Vue 2 build)
    "ChunkLoadError: Loading chunk 3 failed.",
    "Loading CSS chunk 7 failed.",
  ])("matches %j", (message) => {
    expect(isStaleChunkError(new TypeError(message))).toBe(true);
  });

  it.each([new Error("Request failed with status code 500"), null, undefined])(
    "ignores %j",
    (error) => {
      expect(isStaleChunkError(error)).toBe(false);
    },
  );
});

describe("reloadForStaleChunk", () => {
  let location;
  let storage;

  beforeEach(() => {
    location = { assign: vi.fn(), reload: vi.fn() };
    vi.spyOn(window, "location", "get").mockReturnValue(location);
    const data = new Map();
    storage = {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
    };
  });

  afterEach(() => vi.restoreAllMocks());

  it("loads the target route", () => {
    expect(reloadForStaleChunk("/de/faq", { storage, now: 1_000_000 })).toBe(
      true,
    );
    expect(location.assign).toHaveBeenCalledWith("/de/faq");
  });

  it("reloads the current page without a target", () => {
    reloadForStaleChunk(undefined, { storage, now: 1_000_000 });
    expect(location.reload).toHaveBeenCalled();
  });

  it("does not loop when the chunk is still missing after the reload", () => {
    reloadForStaleChunk("/de/faq", { storage, now: 1_000_000 });
    expect(reloadForStaleChunk("/de/faq", { storage, now: 1_010_000 })).toBe(
      false,
    );
    expect(location.assign).toHaveBeenCalledTimes(1);
    // later (e.g. the next deploy) it may reload again
    expect(reloadForStaleChunk("/de/faq", { storage, now: 1_040_000 })).toBe(
      true,
    );
  });

  it("reloads even without usable storage", () => {
    const broken = {
      getItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(reloadForStaleChunk("/de/faq", { storage: broken })).toBe(true);
  });
});
