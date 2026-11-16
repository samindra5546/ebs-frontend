// --- third-party packages ---
import { useCallback, useRef } from 'react';

// --- @accounting module ---
import { getErrorMessage } from '@accounting/hooks/errorMessageHandler';

/**
 * Idempotency key for the centralized voucher entry (`api/VoucherEntry/Save`
 * and `api/VoucherEntry/UpdateVoucher`).
 *
 * One key per voucher form submission: keep it while the user retries the
 * same voucher (timeout, double click, network error) so the backend returns
 * the first result instead of creating a duplicate voucher; make a new one
 * only after a successful save (the next voucher). A refused request (400)
 * saves nothing, so retrying it with the same key is fine.
 *
 * Max 100 characters on the backend. `crypto.randomUUID` exists only in a
 * secure context (https / localhost), so plain-http deployments fall back to
 * `crypto.getRandomValues`, which is available everywhere.
 */
export const newIdempotencyKey = (prefix = 'ui') => {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return `${prefix}:${cryptoApi.randomUUID()}`;

  const bytes = new Uint8Array(16);
  cryptoApi.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(
    ''
  );
  return `${prefix}:${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

/**
 * True when the backend has retired this key for good: a 409 telling the
 * client to "Use a new key" (the vouchers saved under it were deleted or
 * reversed since). Re-sending the same key could only ever get that 409 back,
 * so the form has to move on to a fresh one or the user is stuck until they
 * clear it.
 *
 * Deliberately NOT the other 409s:
 *  - "already used with a different payload": an earlier attempt WAS saved.
 *    A fresh key would let the next Submit create a duplicate of it.
 *  - another user / branch: the key is tied to who saved it, not to retry.
 *
 * Matched on the message because that is the only thing that tells the 409s
 * apart; if the backend adds an error code, switch to that.
 */
export const isIdempotencyKeyRetired = (error) =>
  error?.response?.status === 409 && /new key/i.test(getErrorMessage(error));

/**
 * The key for ONE voucher form. Created when the form mounts (i.e. when it
 * opens), read at submit time, and renewed by the form after a successful save
 * or a Clear - never on a failed save, so a retry sends the same key.
 *
 * A ref, not state: the key is never rendered, and renewing it must not
 * re-render a large form.
 */
export const useIdempotencyKey = (prefix = 'ui') => {
  const keyRef = useRef(null);
  if (keyRef.current === null) keyRef.current = newIdempotencyKey(prefix);

  const getIdempotencyKey = useCallback(() => keyRef.current, []);
  const renewIdempotencyKey = useCallback(() => {
    keyRef.current = newIdempotencyKey(prefix);
  }, [prefix]);

  return { getIdempotencyKey, renewIdempotencyKey };
};
