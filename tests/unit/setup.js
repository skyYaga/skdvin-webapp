import { vi } from "vitest";
import { config } from "@vue/test-utils";
import { atob as nodeAtob } from "buffer";

// jsdom 23+ has a broken atob implementation when Vitest's populateGlobal
// sets up globals, causing recursive calls that corrupt base64 decoding.
// Replace it with Node's Buffer-based implementation.
// See: https://github.com/vitest-dev/vitest/issues/4602
globalThis.atob = (b64) => nodeAtob(b64);

// CSS.supports is not implemented in jsdom
global.CSS = {
  supports: () => false,
  escape: (ident) => ident,
};

// ResizeObserver is not available in jsdom
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// IntersectionObserver is not available in jsdom
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// matchMedia is not available in jsdom. Width queries are answered against
// jsdom's window.innerWidth (1024): Vuetify 4 resolves useDisplay() with
// (min-width: ...) queries, and a blanket `false` would make every test xs.
// Everything else (prefers-color-scheme, ...) does not match.
const matchesWidth = (query) => {
  const min = /min-width:\s*([\d.]+)px/.exec(query);
  const max = /max-width:\s*([\d.]+)px/.exec(query);
  if (!min && !max) return false;
  const width = window.innerWidth;
  return (!min || width >= +min[1]) && (!max || width <= +max[1]);
};
global.matchMedia = vi.fn().mockImplementation((query) => ({
  matches: matchesWidth(query),
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}));

// Suppress Vuetify warnings about missing layout context in tests
const originalWarn = console.warn.bind(console);
console.warn = (...args) => {
  const msg = args[0];
  if (typeof msg === "string" && msg.includes("[Vuetify]")) return;
  originalWarn(...args);
};

// Shallow-mounted (stubbed) Vuetify components still render their default
// slot, so text inside <v-card>, <v-col> etc. stays assertable.
config.global.renderStubDefaultSlot = true;

// VTU stubs set Vuetify props as DOM properties; props that clash with
// read-only Element getters (e.g. `prefix`) produce harmless warnings.
config.global.config.warnHandler = (msg, instance, trace) => {
  if (msg.startsWith("Failed setting prop")) return;
  console.warn(`[Vue warn]: ${msg}${trace}`);
};

// window.scrollTo is not implemented in jsdom (logs an error on each call)
window.scrollTo = vi.fn();
