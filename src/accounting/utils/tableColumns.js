/**
 * Column helpers generic enough for any DataTable consumer.
 *
 * Separate from activityReportColumns.js (which is about the Supplier /
 * Customer / Employee activity reports specifically) so that DataTable itself
 * can use this without depending on a report's own module.
 */

/**
 * A column list flattened to its LEAF columns.
 *
 * A grouped column - one header spanning several real columns, e.g. a recon GL
 * over its Debit/Credit pair - holds the real columns in `columns`, so anything
 * reading `accessorKey` off the top level alone silently skips them. A flat
 * list flattens to itself, so this is a no-op wherever there are no groups.
 */
export const flattenColumnGroups = (columns = []) =>
  (columns ?? []).flatMap((column) =>
    column?.columns?.length ? flattenColumnGroups(column.columns) : [column]
  );
