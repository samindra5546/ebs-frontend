/**
 * Persistent cache for the PDF-ready company logo (a PNG data URL).
 *
 * `pdfCompanyStore` already keeps the encoded logo for the lifetime of the
 * page, so generating fifty reports costs one fetch and one canvas encode.
 * What it cannot survive is a page load — F5, a new tab, or the
 * `window.location.reload()` that follows login — and each of those otherwise
 * repeats an authenticated file download plus a decode/downscale/re-encode
 * before the first report of the session can be built.
 *
 * Deliberately a SINGLE entry: only one company's logo is ever in play, and a
 * `cacheKey` mismatch is therefore both the eviction policy and the
 * invalidation check. `clearLocalStorage()` on logout wipes it, which is the
 * behaviour we want for a privileged asset.
 *
 * Every operation is best-effort. A cache miss, a quota error, a private
 * browsing mode with storage disabled, or hand-corrupted JSON must all degrade
 * to "fetch it again", never to a thrown error — nothing here is required for
 * correctness.
 */

const STORAGE_KEY = '___PDF_LOGO__v1';

// A data URL is base64, so ~1.37 chars per byte. 700k chars is roughly a
// 512KB image - comfortably above what a logo downscaled to LOGO_MAX_PX
// produces, while leaving room in the ~5MB localStorage budget for everything
// else the app stores. An oversized logo still works, it just isn't persisted.
const MAX_CACHED_CHARS = 700_000;

export const readCachedPdfLogo = (cacheKey) => {
  if (!cacheKey) return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const cached = JSON.parse(raw);
    // A different key means the company swapped its logo (or this is a
    // different company) - treat it as a miss so the new one is fetched.
    return cached?.cacheKey === cacheKey ? (cached?.dataUrl ?? null) : null;
  } catch {
    return null;
  }
};

export const writeCachedPdfLogo = (cacheKey, dataUrl) => {
  if (!cacheKey || !dataUrl) return;
  if (dataUrl.length > MAX_CACHED_CHARS) return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cacheKey, dataUrl }));
  } catch {
    // Quota exceeded / storage unavailable - the in-memory store still has the
    // logo for this page, so the only cost is re-encoding after a reload.
  }
};

export const clearCachedPdfLogo = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to recover from - the key either isn't there or can't be read.
  }
};
