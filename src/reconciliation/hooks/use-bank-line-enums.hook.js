// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

/**
 * Lookup tables for the ints a BANK reconciliation line carries - the bank
 * twin of use-line-enums.hook.js.
 *
 * A `BankReconciliationRun/Lines` row reports `direction`, `matchOrigin`,
 * `mismatchReason` and `resolvedAction` as bare numbers (confirmed against a
 * real row, 2026-10-04). Four tiny fixed lookups, fetched once for the
 * session; `enabled` gates them together.
 */

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

const useBankLineEnums = (enabled = true) => {
  const { data: directions } = useGET(
    API.BANK_RECON_ENUM_DIRECTIONS,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: matchOrigins } = useGET(
    API.BANK_RECON_ENUM_MATCH_ORIGINS,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: mismatchReasons } = useGET(
    API.BANK_RECON_ENUM_MISMATCH_REASONS,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: actions } = useGET(
    API.BANK_RECON_ENUM_ACTIONS,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );

  return useMemo(
    () => ({
      directionNames: toEnumNameMap(toEnumOptions(directions)),
      matchOriginNames: toEnumNameMap(toEnumOptions(matchOrigins)),
      mismatchReasonNames: toEnumNameMap(toEnumOptions(mismatchReasons)),
      // value -> CODE ("AmbiguousCandidates" ...): decides how a mismatch is
      // resolved, and a code is a contract where the int is not.
      mismatchReasonCodes: new Map(
        (Array.isArray(mismatchReasons?.data) ? mismatchReasons.data : [])
          .filter((item) => item?.value != null && item?.code)
          .map((item) => [String(item.value), item.code])
      ),
      actionNames: toEnumNameMap(toEnumOptions(actions)),
      // value -> CODE ("Rectified" ...): a half-done two-step resolution is
      // recognised by the action recorded on the line (pendingStepFor).
      actionCodes: new Map(
        (Array.isArray(actions?.data) ? actions.data : [])
          .filter((item) => item?.value != null && item?.code)
          .map((item) => [String(item.value), item.code])
      )
    }),
    [directions, matchOrigins, mismatchReasons, actions]
  );
};

export default useBankLineEnums;
