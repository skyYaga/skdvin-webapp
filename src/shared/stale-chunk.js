// After a deploy, a tab that is still open on the old version asks for
// chunks that no longer exist (hashed names). The import fails; loading the
// page again fetches the new index.html and its chunks.

// Messages of a failed dynamic import: Chrome, Firefox, Safari, and Vite's
// preload helper for CSS. The last two are webpack's (Vue 2 build).
const PATTERNS = [
  /Failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /Importing a module script failed/i,
  /Unable to preload CSS/i,
  /ChunkLoadError/i,
  /Loading (CSS )?chunk .* failed/i,
];

const KEY = "skdvin:stale-chunk-reload";
// If the chunk is still missing after a reload (a broken deploy, offline),
// reloading again would loop: give up for this long.
const RETRY_AFTER_MS = 30_000;

export function isStaleChunkError(error) {
  const message = error?.message ?? String(error ?? "");
  return PATTERNS.some((pattern) => pattern.test(message));
}

/**
 * Loads `url` (default: the current page) unless that was just tried.
 * @returns {boolean} whether the page is being reloaded
 */
export function reloadForStaleChunk(
  url,
  { storage = sessionStorage, now = Date.now() } = {},
) {
  try {
    const last = Number(storage.getItem(KEY)) || 0;
    if (now - last < RETRY_AFTER_MS) return false;
    storage.setItem(KEY, String(now));
  } catch {
    // storage unavailable (privacy mode): reload anyway, at worst once more
  }
  if (url) window.location.assign(url);
  else window.location.reload();
  return true;
}
