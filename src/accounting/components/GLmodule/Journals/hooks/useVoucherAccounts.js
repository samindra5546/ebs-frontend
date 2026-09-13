import { useEffect, useState } from 'react';
import { API } from '@/accounting/api/endpoints';
import useGET from '@/accounting/hooks/use-get.hook';
import formatDate from '@/accounting/utils/formatDate';
import {
  buildReconDropdownUrl,
  hasReconDropdown
} from '@/accounting/components/GLmodule/Helpers365/reconDropdownUrl';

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
  isSubmitted,
  setReqUrl,
  setCurrentIndex
}) {
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const [modalName, setModalName] = useState('');

  const canFetchGL = !!watch('transDate') && !!watch('voucherCategoryId');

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
      // Same reason as the trigger at the end of this handler: clearing the
      // account drops the S/C/E requirement, but the error sits on scbId while
      // the field the user changed is the account number.
      if (isSubmitted) trigger(`${index}.scbId`);
      return;
    }

    setValue(`${index}.accountNo`, obj?.accountNo || '', { shouldDirty: true });
    setValue(`${index}.accName`, obj?.accName || '', { shouldDirty: true });
    // GetGlForVoucherEntry returns the account id as `chartOfAccountId` (not `id`)
    setValue(`${index}.chartofAccountId`, obj?.chartOfAccountId || '', {
      shouldDirty: true
    });

    // Any account change invalidates whichever S/C/E party was picked before -
    // even for another recon account, since that is a different reconGlId and
    // the old party is not mapped to it. Batch voucher has always done this
    // (reconTypeHandler); single voucher did not, so the stale party stayed in
    // form state and was submitted while the dropdown showed nothing selected.
    setValue(`${index}.scbId`, null, { shouldDirty: true });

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
      setReqUrl(buildReconDropdownUrl(obj.reconGLFor, obj.chartOfAccountId));
    } else {
      // Switching to a NON-recon account used to leave isReconGL/reconGlFor/
      // reconGlId set from the previous account, so `scbId`'s
      // .when('isReconGL') kept demanding a party while the control was empty
      // and readOnly - an error with no way to satisfy it. Clearing the
      // dropdown options too keeps EntryRow's readOnly check in step.
      setValue(`${index}.isReconGL`, false, { shouldDirty: true });
      setValue(`${index}.reconGlFor`, '', { shouldDirty: true });
      setValue(`${index}.reconGlId`, null, { shouldDirty: true });
      setValue(`${index}.scbDropdown`, [], { shouldDirty: true });
      setReqUrl(null);
    }
    setCurrentIndex(index);

    // Every write above is a bare setValue, which re-runs no validation, and
    // the S/C/E error lives on scbId while the field the user changed is the
    // account number - so nothing would otherwise clear it. Gated on
    // isSubmitted: before the first submit there are no errors on screen and
    // validating here would invent one for a party not yet asked for.
    if (isSubmitted) trigger(`${index}.scbId`);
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
    if (isSubmitted) trigger(`${modalName}.scbId`);
  };

  return {
    allGlFiltered,
    getSelectedValueGlName,
    getItemFromParentGlTable,
    setModalName
  };
}
