import { checkForConfirmation } from './other-text';

/**
 * Delete confirmation, accounting-side.
 *
 * A preset over `checkForConfirmation` so callers do not repeat the same
 * title/warning/button text, and so modules can stop importing
 * `flight/helpers/swalConfirmations` (the flight tree is deprecated).
 *
 * Returns `{ isConfirmed }` rather than the bare boolean `checkForConfirmation`
 * gives, deliberately: every existing call site is
 * `deleteConfirmation().then((result) => result.isConfirmed)`, so keeping the
 * object shape makes this a drop-in for flight's version with no call-site
 * change. The styling differs slightly - accounting's dialog uses the shared
 * `isWarning` icon and reversed buttons - which is the point of moving.
 */
export const deleteConfirmation = async ({
  text = "You won't be able to revert this!"
} = {}) => ({
  isConfirmed: await checkForConfirmation({
    title: 'Are you sure?',
    msg: text,
    isWarning: true,
    confirmButtonText: 'Yes, delete it!'
  })
});
