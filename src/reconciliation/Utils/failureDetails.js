/**
 * Reading a refused request's body into `{ message, failures, warnings }`.
 *
 * Shared by Bank Reconciliation (upload, run) and the run lines' resolve
 * modal - every bank reconciliation write answers refusals the same way.
 */

/** A clean list of non-empty strings, whatever the backend sent. */
export const toMessageList = (value) =>
  Array.isArray(value)
    ? value
        .filter((item) => item !== null && item !== undefined)
        .map(String)
        .filter((item) => item.trim())
    : [];

/**
 * The reasons out of a refused request's response body - the upload's, and
 * the run's (whose error shape is undocumented, so it gets the same reading).
 *
 * `BankStatementUpload/Upload` answers 400 with the generic "The statement was
 * not imported." as `message` and the actual reasons in `data.failures`
 * (observed 2026-10-04: "This exact file was already imported on ..."), plus
 * `data.warnings`.
 *
 * ASP.NET's OWN 400 - a model-binding rejection that never reaches the
 * importer - is a ProblemDetails instead: `{ title, errors: { field: [...] } }`
 * with no `data`. Its messages are folded into `failures`, so that shape is
 * explained too rather than showing a bare "One or more validation errors".
 */
export const toFailureDetails = (body) => {
  const modelErrors =
    body?.errors && typeof body.errors === 'object'
      ? Object.values(body.errors).flat()
      : [];

  return {
    message: body?.message || body?.title || null,
    failures: [
      ...toMessageList(body?.data?.failures),
      ...toMessageList(modelErrors)
    ],
    warnings: toMessageList(body?.data?.warnings)
  };
};
