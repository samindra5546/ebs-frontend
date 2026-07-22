import { useEffect, useState } from 'react';
import { API } from '@/accounting/api/endpoints';
import useGET from '@/accounting/hooks/use-get.hook';
import formatDate from '@/accounting/utils/formatDate';
import { reconGlTypes } from '@/accounting/utils/constants';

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
      setValue(`${index}.scbId`, null, { shouldDirty: true });
      return;
    }

    setValue(`${index}.accountNo`, obj?.accountNo || '', { shouldDirty: true });
    setValue(`${index}.accName`, obj?.accName || '', { shouldDirty: true });
    // GetGlForVoucherEntry returns the account id as `chartOfAccountId` (not `id`)
    setValue(`${index}.chartofAccountId`, obj?.chartOfAccountId || '', {
      shouldDirty: true
    });

    if (obj.isReconGL) {
      setValue(`${index}.reconGlId`, obj?.chartOfAccountId || '', {
        shouldDirty: true
      });
      setValue(`${index}.isReconGL`, true, { shouldDirty: true });
      setValue(`${index}.reconGlFor`, obj?.reconGLFor, { shouldDirty: true });
      let url = null;
      if (obj.reconGLFor === reconGlTypes.Vendor) {
        url = `${API.SUPPLIER_DD}?reconGlId=${obj.chartOfAccountId}&hasReconGL=true&active=true`;
      } else if (obj.reconGLFor === reconGlTypes.Customer) {
        url = `${API.CUSTOMER_DD}?reconGlId=${obj.chartOfAccountId}&hasReconGL=true&active=true`;
      } else if (obj.reconGLFor === reconGlTypes.Bank) {
        url = `${API.DROPDOWN_ACCOUNT}?reconGlId=${obj.chartOfAccountId}`;
      }
      setReqUrl(url);
    } else {
      setReqUrl(null);
    }
    setCurrentIndex(index);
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

    clearErrors([`${modalName}.accountNo`, `${modalName}.accName`]);
  };

  return {
    allGlFiltered,
    getSelectedValueGlName,
    getItemFromParentGlTable,
    setModalName
  };
}
