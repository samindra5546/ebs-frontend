import Swal from 'sweetalert2';

/**
 * Has this voucher been posted to the ledger?
 *
 * Three independent markers are checked rather than just `postingStatus`,
 * because this is a security-relevant gate and a single key is a single point of
 * failure - if a payload ever omits `postingStatus` (or a new endpoint spells it
 * differently), a truthy `postedDate` / `postingBy` still gives the right answer.
 * An unposted voucher has all three null/false.
 *
 * `postingStatus` is also matched against the STRING 'true': this API has a
 * documented habit of returning booleans/numbers as strings on the by-id
 * endpoint (see rateType, which comes back as "1" - useJournalForm.js), and
 * `'false' === true` is false while `Boolean('false')` is true, so a plain
 * truthy check here would be actively wrong.
 */
export const isPostedVoucher = (voucher) => {
  if (!voucher) return false;

  const { postingStatus, postedDate, postingBy } = voucher;

  return (
    postingStatus === true ||
    postingStatus === 'true' ||
    Boolean(postedDate) ||
    Boolean(postingBy)
  );
};

/**
 * Dead end for someone who reached the full voucher editor for an already-posted
 * voucher - only possible by typing/sharing the URL, since the voucher list
 * routes posted rows to the narration-only modal instead.
 *
 * Deliberately NOT dismissible: no outside click, no Escape, no close button,
 * and a single action that leaves the page. Dismissing it would leave an
 * editable form for ledger-committed data on screen, which is the whole thing
 * being prevented. (The dark backdrop stays - `backdrop: false` would only
 * remove the overlay, making the page behind it look interactive.)
 */
export const postedVoucherBlockedAlert = () =>
  Swal.fire({
    title: 'Voucher Already Posted',
    html:
      'This voucher has been posted to the ledger, so it can no longer be edited here.<br/><br/>' +
      'Open it from the <b>Posted</b> tab of the voucher list.',
    icon: 'warning',
    iconColor: '#d33',
    confirmButtonText: 'Back to Voucher List',
    confirmButtonColor: '#3085d6',
    allowOutsideClick: false,
    allowEscapeKey: false,
    showCancelButton: false,
    showCloseButton: false
  });
