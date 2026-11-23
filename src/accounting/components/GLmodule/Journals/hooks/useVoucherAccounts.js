// --- third-party packages ---
import { useEffect, useState } from 'react';
import get from 'lodash/get';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import {
  buildReconDropdownUrl,
  hasReconDropdown
} from '@accounting/components/GLmodule/Helpers365/reconDropdownUrl';
import useGET from '@accounting/hooks/use-get.hook';
import formatDate from '@accounting/utils/formatDate';

/**
 * Owns the chart-of-accounts (GL) list for voucher entry.
 *
 * The GL list is fetched per date + voucher type (the gatekeeper keys). Selecting an
 * account fills the row; if it is a recon GL, it flags the row and triggers the matching
 * S/C/B dropdown (via setReqUrl / setCurrentIndex from useReconDropdown) — recon XOR COA.
 */
export default function useVoucherAccounts({
  watch,
  setValue,
  getValues,
  clearErrors,
  trigger,
  errors,
  setReqUrl,
  setCurrentIndex
}) {
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const [modalName, setModalName] = useState('');

  const canFetchGL = !!watch('transDate') && !!watch('voucherCategoryId');

  // Two rules depend on the row's ACCOUNT but report on another field: the
  // S/C/E party on `scbId` and the bank reference on `reference`
  // (bankReference.js). The account handlers below write with bare setValue,
  // which re-validates nothing, so they call this. CLEAR-ONLY: it re-checks
  // only a field that already shows an error, so it can drop a stale message
  // but never raise a new one before submit - see the note at the end of
  // getSelectedValueGlName.
  const revalidateShownAccountErrors = (base) => {
    const shown = ['scbId', 'reference']
      .map((field) => `${base}.${field}`)
      .filter((path) => get(errors, path));
    if (shown.length) trigger(shown);
  };

  const { data: { data: allGL } = {}, isSuccess: coaLoaded } =
    useGET(
      `${API.GetGlForVoucherEntry}?transDate=${formatDate(
        watch('transDate')
      )}&voucherTypeId=${watch('voucherCategoryId')}`,
      null,
      canFetchGL
    ) ?? {};

  useEffect(() => {
    const temp = allGL?.map((item) => ({ ...item }));
    setAllGlFiltered(temp);
  }, [coaLoaded]);

  const getSelectedValueGlName = (obj, index) => {
    if (!obj) {
      if (getValues(`${index}.accountNo`)) return;
      setValue(`${index}.accName`, '', { shouldDirty: true });
      setValue(`${index}.chartofAccountId`, '', { shouldDirty: true });
      setValue(`${index}.currentBalance`, '', { shouldDirty: true });
      setValue(`${index}.currentAccTypeId`, '', { shouldDirty: true });
      setValue(`${index}.isReconGL`, false, { shouldDirty: true });
      setValue(`${index}.reconGlFor`, '', { shouldDirty: true });
      setValue(`${index}.reconGlId`, null, { shouldDirty: true });
      setValue(`${index}.scbId`, null, { shouldDirty: true });
      setValue(`${index}.scbDropdown`, [], { shouldDirty: true });
      setReqUrl(null);
      // Clear-only, same as the trigger at the end of this handler: clearing
      // the account drops the S/C/E and bank reference requirements, but those
      // errors sit on scbId / reference while the field the user changed is
      // the account number.
      revalidateShownAccountErrors(index);
      return;
    }

    // `getSelectedValue` is NOT user-only. EntryRow passes `onPasteAutoFill`,
    // which makes CommonInputFields fire this handler PROGRAMMATICALLY as soon
    // as the account options load - once per row, on every edit-mode
    // hydration. So anything destructive here has to establish that the
    // account actually CHANGED first, or it wipes the state hydration just
    // restored. That is exactly what happened: an unconditional
    // `setValue(scbId, null)` blanked every saved S/C/B party a moment after
    // it appeared, and (because the same handler sets isReconGL) left the
    // voucher failing "S / C / E account is required" on a row nobody touched.
    // NOT comparable on accountNo: AutoComplete's handleOnChange commits
    // `onChange(selected.value)` BEFORE calling getSelectedValue, so by the
    // time we run, accountNo is already the new value even on a real user
    // pick - the comparison would never see a change.
    //
    // reconGlId is the reliable signal. The recon branch below sets it to the
    // account's own chartOfAccountId, and edit hydration seeds it from the
    // saved row, so "the row is already linked to THIS recon GL" means this
    // call is the programmatic replay, not a new selection.
    const previousReconGlId = getValues(`${index}.reconGlId`) || null;
    const nextReconGlId = obj?.isReconGL ? obj?.chartOfAccountId || null : null;
    const reconChanged =
      String(previousReconGlId ?? '') !== String(nextReconGlId ?? '');

    setValue(`${index}.accountNo`, obj?.accountNo || '', { shouldDirty: true });
    setValue(`${index}.accName`, obj?.accName || '', { shouldDirty: true });
    // GetGlForVoucherEntry returns the account id as `chartOfAccountId` (not `id`)
    setValue(`${index}.chartofAccountId`, obj?.chartOfAccountId || '', {
      shouldDirty: true
    });
    setValue(`${index}.currentBalance`, obj?.currentBalance ?? '', {
      shouldDirty: true
    });
    setValue(`${index}.currentAccTypeId`, obj?.accTypeId ?? '', {
      shouldDirty: true
    });

    // Any REAL account change invalidates whichever S/C/E party was picked
    // before - even for another recon account, since that is a different
    // reconGlId and the old party is not mapped to it. Batch voucher has always
    // done this (reconTypeHandler); single voucher did not, so the stale party
    // stayed in form state and was submitted while the dropdown showed nothing
    // selected. Guarded, per the note above, so a programmatic replay of the
    // account the row already has cannot clear it.
    if (reconChanged) setValue(`${index}.scbId`, null, { shouldDirty: true });

    if (obj.isReconGL) {
      setValue(`${index}.reconGlId`, obj?.chartOfAccountId || '', {
        shouldDirty: true
      });
      setValue(`${index}.isReconGL`, true, { shouldDirty: true });
      setValue(`${index}.reconGlFor`, obj?.reconGLFor, { shouldDirty: true });
      // Employee (reconGlTypes.Employee === 6) used to be missing from this
      // if-chain: an employee-recon account gave a null url -> empty S/C/E
      // dropdown -> readOnly field that `scbId`'s `when('isReconGL')` still
      // requires, i.e. a voucher that could never be submitted. The shared map
      // is now the only place party types are enumerated, so batch voucher,
      // this pick-an-account path and edit-mode hydration cannot drift again.
      // Only (re)load the party list when the account actually changed. On
      // hydration fetchAccountDetails has already populated every recon row's
      // scbDropdown through its own request, so firing this as well produced a
      // second identical call per row - visible as duplicate
      // DropdownForEmployee / DropdownForCustomers in the network panel. It is
      // also what made useNoMappedReconAccountAlert reachable on edit-open,
      // contrary to the contract documented in that hook.
      //
      // setCurrentIndex moves WITH setReqUrl, never separately: useReconDropdown
      // writes the query result to `${currentIndex}.scbDropdown`, so advancing
      // the index without the url lands one row's party list on another row.
      if (reconChanged) {
        setCurrentIndex(index);
        setReqUrl(buildReconDropdownUrl(obj.reconGLFor, obj.chartOfAccountId));
      }
    } else {
      // Switching to a NON-recon account used to leave isReconGL/reconGlFor/
      // reconGlId set from the previous account, so `scbId`'s
      // .when('isReconGL') kept demanding a party while the control was empty
      // and readOnly - an error with no way to satisfy it. Clearing the
      // dropdown options too keeps EntryRow's readOnly check in step.
      setValue(`${index}.isReconGL`, false, { shouldDirty: true });
      setValue(`${index}.reconGlId`, null, { shouldDirty: true });
      // Also gated: an ungated setReqUrl(null) here fired on every non-recon
      // row's hydration replay, cancelling a recon row's in-flight party fetch.
      if (reconChanged) {
        setValue(`${index}.reconGlFor`, '', { shouldDirty: true });
        setValue(`${index}.scbDropdown`, [], { shouldDirty: true });
        setCurrentIndex(index);
        setReqUrl(null);
      }
    }

    // Every write above is a bare setValue, which re-runs no validation, and
    // the S/C/E error lives on scbId while the field the user changed is the
    // account number - so nothing would otherwise clear it.
    //
    // CLEAR-ONLY. This was gated on isSubmitted, which is true from the moment
    // the user's first Update attempt fails - i.e. exactly when errors are on
    // screen - so `trigger()` (which validates unconditionally) RAISED
    // "S / C / E account is required" the instant a recon account was picked,
    // before the user could possibly reach the party field. Re-validating only
    // when an error is ALREADY on that path keeps the intent - switching to a
    // non-recon account drops the stale error - without ever inventing one.
    // Submit still raises it normally. Also gated on reconChanged so a
    // hydration replay cannot re-run the resolver once per row. The bank
    // reference rule rides along: it only changes when the recon type does.
    if (reconChanged) revalidateShownAccountErrors(index);
  };

  const getItemFromParentGlTable = (item) => {
    const accountExists = allGlFiltered.some(
      (account) => account.accountNo === item.accountNo
    );

    if (!accountExists) {
      if (allGlFiltered?.length > 0) {
        const keys = Object.keys(allGlFiltered[0]);
        const newAccountConsistent = keys.reduce((acc, key) => {
          acc[key] = item[key] !== undefined ? item[key] : '';
          return acc;
        }, {});

        setAllGlFiltered([...allGlFiltered, newAccountConsistent]);
      } else {
        setAllGlFiltered([item]);
      }
    }

    setValue(`${modalName}.accountNo`, item?.accountNo || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.accName`, item?.accName || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.chartofAccountId`, item?.id || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.currentBalance`, item?.currentBalance || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.currentAccTypeId`, item?.accTypeId || '', {
      shouldDirty: true
    });

    // Recon state was not touched here at all, so an account picked through the
    // search modal kept whatever isReconGL/reconGlFor/scbId the PREVIOUS
    // account had left behind - the same dead-end the pick-an-account path had.
    // Mirrors handleCOAfromSearchModal in Voucher365.jsx.
    setValue(`${modalName}.scbId`, null, { shouldDirty: true });

    const reconGLType = item?.reconGLFor;
    if (hasReconDropdown(reconGLType)) {
      setValue(`${modalName}.isReconGL`, true, { shouldDirty: true });
      setValue(`${modalName}.reconGlFor`, reconGLType, { shouldDirty: true });
      setValue(`${modalName}.reconGlId`, item?.id || '', { shouldDirty: true });
      setCurrentIndex(modalName);
      setReqUrl(buildReconDropdownUrl(reconGLType, item?.id));
    } else {
      setValue(`${modalName}.isReconGL`, false, { shouldDirty: true });
      setValue(`${modalName}.reconGlFor`, '', { shouldDirty: true });
      setValue(`${modalName}.reconGlId`, null, { shouldDirty: true });
      setValue(`${modalName}.scbDropdown`, [], { shouldDirty: true });
      setReqUrl(null);
    }

    clearErrors([`${modalName}.accountNo`, `${modalName}.accName`]);
    // Clear-only - see getSelectedValueGlName.
    revalidateShownAccountErrors(modalName);
  };

  return {
    allGlFiltered,
    getSelectedValueGlName,
    getItemFromParentGlTable,
    setModalName
  };
}
