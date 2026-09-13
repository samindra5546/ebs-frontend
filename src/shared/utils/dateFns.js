/**
 * Single entry point for date-fns.
 *
 * Import from here, NOT from 'date-fns' directly. The package's root barrel
 * re-exports everything, so `import { format } from 'date-fns'` drags all
 * ~1085 of its modules into the Rollup graph and inflates build memory, even
 * though tree-shaking strips them from the output again.
 *
 * Each line below is a per-function deep import, which pulls only that
 * function. Add a new line when a new date-fns function is needed.
 */
export { default as differenceInDays } from 'date-fns/differenceInDays';
export { default as endOfMonth } from 'date-fns/endOfMonth';
export { default as format } from 'date-fns/format';
export { default as isValid } from 'date-fns/isValid';
export { default as startOfMonth } from 'date-fns/startOfMonth';
export { default as startOfToday } from 'date-fns/startOfToday';
export { default as subDays } from 'date-fns/subDays';
export { default as subMonths } from 'date-fns/subMonths';
