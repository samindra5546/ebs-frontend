import { useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

/**
 * Warn that a recon-linked account has no counterparties mapped to it.
 *
 * Dismissible, unlike postedVoucherGuard's alert - this is informational. The
 * user's way out is to pick a different account, which is exactly what the
 * message tells them.
 */
export const noMappedReconAccountAlert = () =>
  Swal.fire({
    title: 'No Mapped Account Found',
    html:
      'The selected account is reconciliation-linked, but no Supplier / Customer / Employee / Bank account is mapped to it yet.<br/><br/>' +
      'Pick a different account, or ask an administrator to map one before using this account.',
    icon: 'warning',
    iconColor: '#d33',
    confirmButtonText: 'OK',
    confirmButtonColor: '#3085d6'
  });

/**
 * Fires the alert once when a recon GL's S/C/E dropdown comes back EMPTY.
 *
 * Without it the row is a silent dead end: the S/C/E control renders readOnly
 * (nothing to choose from) while the S/C/E-required rule still fails, so the
 * voucher cannot be submitted and nothing on screen explains why.
 *
 * Keyed on the URL so it fires once per account rather than on every render or
 * refetch, and only after `isSuccess` - an in-flight or failed request also has
 * zero options, and neither means "nothing is mapped".
 *
 * Only covers the interactive pick-an-account path - but that is a property of
 * the CALLERS, not of this hook, and it was briefly untrue: single voucher's
 * account handler re-fires programmatically for every row during edit-mode
 * hydration (CommonInputFields' onPasteAutoFill effect), so it was setting the
 * query url on open and could pop this Swal over a saved voucher. The callers
 * now only move that url when the row's recon GL actually CHANGES, which also
 * restores this contract. Keep that in mind before wiring a new caller:
 * anything that sets the url on a programmatic replay will pop this.
 */
export default function useNoMappedReconAccountAlert({
  url,
  isSuccess,
  optionCount
}) {
  const alertedUrlRef = useRef(null);

  useEffect(() => {
    if (!url || !isSuccess) return;

    if (optionCount > 0) {
      // Re-arm: the same account can come back empty later (options changed
      // server-side) and should warn again.
      if (alertedUrlRef.current === url) alertedUrlRef.current = null;
      return;
    }

    if (alertedUrlRef.current === url) return;
    alertedUrlRef.current = url;
    noMappedReconAccountAlert();
  }, [url, isSuccess, optionCount]);
}
