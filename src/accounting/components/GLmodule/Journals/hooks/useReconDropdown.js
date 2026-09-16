// --- third-party packages ---
import { useEffect, useState } from 'react';

// --- @accounting module ---
import {
  buildReconDropdownUrlFromRow,
  getReconPartyFromRow
} from '@/accounting/components/GLmodule/Helpers365/reconDropdownUrl';
import useNoMappedReconAccountAlert from '@/accounting/components/GLmodule/Helpers365/useNoMappedReconAccountAlert';
import useGET from '@/accounting/hooks/use-get.hook';
import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';

// Shares one fetch per URL across all rows in the same fetchAccountDetails call.
const fetchCachedSCBDropdown = async (url, cache) => {
  if (cache.has(url)) return cache.get(url);

  try {
    const response = await accountingAxiosInstance.get(url);
    const savedSCBDropdown = response?.data?.data ?? [];
    cache.set(url, savedSCBDropdown);
    return savedSCBDropdown;
  } catch (err) {
    console.error(`Failed to fetch SCB dropdown for ${url}`, err);
    return [];
  }
};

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
export default function useReconDropdown({
  setValue,
  getValues,
  onSavedPartyLoaded = () => {}
}) {
  const [reqUrl, setReqUrl] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);

  const { data: { data: scbDropdownRaw } = {}, isSuccess } = useGET(
    reqUrl,
    null,
    !!reqUrl
  );

  // Same warning batch voucher shows: a recon account with nothing mapped to it
  // leaves the S/C/E control empty but still required.
  useNoMappedReconAccountAlert({
    url: reqUrl,
    isSuccess,
    optionCount: scbDropdownRaw?.length ?? 0
  });
  // Shared by the live-pick path below AND fetchAccountDetails (edit
  // hydration) - both fetch the same raw API shape and must build the same
  // "name (code)" label, or the two paths silently disagree on what the S/C/B
  // dropdown shows depending on how the row's options got there.
  const mapScbDropdownOption = (i) => ({
    name: i?.code ? `${i?.name} (${i?.code})` : i?.name,
    code: i?.code,
    id: i?.id
  });
  const scbDropdownRawMapped = scbDropdownRaw?.map(mapScbDropdownOption);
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
      const savedParty = getReconPartyFromRow(item);
      if (savedParty) onSavedPartyLoaded(savedParty);

      if (!item?.reconGlId) continue;

      const url = buildReconDropdownUrlFromRow(item);
      if (!url) continue;

      const savedSCBDropdown = await fetchCachedSCBDropdown(url, cache);

      // Set SCB dropdown for the specific row without replacing the whole
      // array - mapped through the same "name (code)" transform as the
      // live-pick path above, or a reopened saved voucher shows options with
      // no code suffix.
      setValue(
        `transactionDetailsGlobals.${index}.scbDropdown`,
        savedSCBDropdown?.map(mapScbDropdownOption),
        { shouldDirty: true }
      );
    }
  };

  return { setReqUrl, setCurrentIndex, fetchAccountDetails };
}
