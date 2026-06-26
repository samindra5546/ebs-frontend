import { useEffect, useState } from 'react';
import { API } from '@/accounting/api/endpoints';
import useGET from '@/accounting/hooks/use-get.hook';
import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';

/**
 * Owns the Supplier/Customer/Bank (S/C/B) counterparty dropdown for recon GL rows.
 *
 * When a recon account is selected, the consumer sets `reqUrl` (via setReqUrl) and
 * the active row index (setCurrentIndex); this hook fetches the matching counterparty
 * list and caches it on that row's `scbDropdown` field.
 *
 * `fetchAccountDetails` re-loads the S/C/B lists for all recon rows of a given record
 * (used on edit-hydration and when a template is loaded).
 */
export default function useReconDropdown({ setValue, getValues }) {
  const [reqUrl, setReqUrl] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);

  const { data: { data: scbDropdownRaw } = {} } = useGET(reqUrl, null, !!reqUrl);
  const scbDropdownRawMapped = scbDropdownRaw?.map((i) => ({
    name: `${i.name}${i.code ? ` (${i.code})` : ''}`,
    code: i.code,
    id: i.id
  }));
  const scbDropdown = reqUrl ? scbDropdownRawMapped : [];

  useEffect(() => {
    if (!scbDropdown) return;

    const currentOptions = getValues(`${currentIndex}.scbDropdown`) || [];
    // Only update if changed
    if (JSON.stringify(currentOptions) !== JSON.stringify(scbDropdown)) {
      setValue(`${currentIndex}.scbDropdown`, scbDropdown, {
        shouldDirty: true
      });
    }
  }, [scbDropdown, currentIndex, setValue, getValues]);

  const fetchAccountDetails = async (invoiceEditData) => {
    if (!invoiceEditData?.moduleWiseTransactionDetails?.length) return;
    const cache = new Map();

    for (const [
      index,
      item
    ] of invoiceEditData.moduleWiseTransactionDetails.entries()) {
      if (item?.reconGlId) {
        let url = null;

        if (item.supplierId) {
          url = `${API.SUPPLIER_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
        } else if (item.customerId) {
          url = `${API.CUSTOMER_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
        } else if (item.bankAccountId) {
          url = `${API.DROPDOWN_ACCOUNT}?reconGlId=${item.reconGlId}`;
        }

        if (!url) continue;

        let savedSCBDropdown = [];
        if (cache.has(url)) {
          savedSCBDropdown = cache.get(url);
        } else {
          try {
            const response = await accountingAxiosInstance.get(url);
            savedSCBDropdown = response?.data?.data ?? [];
            cache.set(url, savedSCBDropdown);
          } catch (err) {
            console.error(`Failed to fetch SCB dropdown for ${url}`, err);
          }
        }

        // Set SCB dropdown for the specific row without replacing the whole array
        setValue(
          `transactionDetailsGlobals.${index}.scbDropdown`,
          savedSCBDropdown,
          { shouldDirty: true }
        );
      }
    }
  };

  return { setReqUrl, setCurrentIndex, fetchAccountDetails };
}
