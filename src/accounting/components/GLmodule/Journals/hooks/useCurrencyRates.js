import { useEffect, useRef } from 'react';
import { useWatch } from 'react-hook-form';
import { API } from '@/accounting/api/endpoints';
import useGET from '@/accounting/hooks/use-get.hook';
import formatDate from '@/accounting/utils/formatDate';
import { dateFormatter } from '@/accounting/utilities/acc_dateFormatter';

/**
 * Owns multi-currency conversion rates for a voucher.
 *
 * Everything is computed against USD as base. Loads rates for the selected date,
 * fills them from the chosen Rate Type, derives target→BDT, resets on date change,
 * preserves saved rates in edit mode, and surfaces the fallback-rate helper text.
 */
export default function useCurrencyRates({
  control,
  watch,
  setValue,
  hasInvoiceId,
  invoiceEditData,
  activeBranch,
  isActiveBranchCurrencyBDT
}) {
  const selectedTransactionDate = watch('transDate');

  // saved rates captured so a reset/refetch can't overwrite an edited voucher's rates
  // TEMP: hardcoded to 1 pending backend rate-calculation work, same as
  // initialConfiguration.js's initialValues - REVERT once the backend is ready.
  const initialRatesRef = useRef({
    rateType: 1,
    isRateModified: false,
    usdToTargetRate: 1,
    usdToBDTRate: 1
  });

  const { data: { data: conversionRate } = {} } = useGET(
    `${API.GetConversionRate}?ConversionDate=${formatDate(selectedTransactionDate)}&CurrencyId=${activeBranch?.currencyId}`,
    null,
    !!selectedTransactionDate && !!activeBranch?.currencyId,
    true
  );

  const isRateLoaded = !!conversionRate?.length > 0;
  const isRateTypeSelected = watch('rateType');

  // Update initialRatesRef when invoiceEditData changes
  // TEMP: hardcoded to 1 pending backend rate-calculation work - REVERT
  // once the backend is ready.
  useEffect(() => {
    if (hasInvoiceId && invoiceEditData && isRateLoaded) {
      initialRatesRef.current = {
        rateType: 1,
        isRateModified: false,
        usdToTargetRate: 1,
        usdToBDTRate: 1
      };
    }
  }, [hasInvoiceId, invoiceEditData, isRateLoaded]);

  const targetRate = useWatch({ control, name: 'usdToTargetRate' });
  const bdtRate = useWatch({ control, name: 'usdToBDTRate' });

  //setting usdToBDTRate
  useEffect(() => {
    if (isActiveBranchCurrencyBDT && targetRate > 0) {
      setValue('usdToBDTRate', targetRate);
    }
  }, [targetRate, isActiveBranchCurrencyBDT, setValue]);

  //setting targetToBdt
  useEffect(() => {
    if (bdtRate > 0 && targetRate > 0) {
      const calculated = (bdtRate / targetRate).toFixed(4);
      setValue('targetToBdt', calculated);
    } else setValue('targetToBdt', null);
  }, [targetRate, bdtRate, setValue]);

  // TEMP: hardcoded to 1 pending backend rate-calculation work - resetting to
  // null would fail yup validation now that the rate fields are hidden and
  // can never be refilled by the user. REVERT once the backend is ready.
  const resetCurrencyFields = () => {
    setValue('rateType', 1);
    setValue('usdToTargetRate', 1);
    setValue('usdToBDTRate', 1);
    setValue('targetToBdt', 1);
    setValue('isRateModified', false);
  };

  //resetting all currency field on selectedTransactionDate change
  useEffect(() => {
    if (
      hasInvoiceId &&
      formatDate(invoiceEditData?.transDate) === selectedTransactionDate
    )
      return;
    resetCurrencyFields();
  }, [selectedTransactionDate]);

  const handleCurrencyCategory = (selected) => {
    if (!isRateLoaded) return;

    const isBank = selected?.name?.toLowerCase() === 'bank';
    const targetKey = isBank ? 'usdToTargetRateBank' : 'usdToTargetRateIATA';

    const branchCurrency = activeBranch?.currencyCode?.toLowerCase();

    let usdToBdtRate;
    let usdToTargetRate;

    for (const rate of conversionRate || []) {
      const code = rate?.currencyCode?.toLowerCase();

      if (code === 'bdt') {
        usdToBdtRate = rate?.[targetKey];
      }

      if (code === branchCurrency) {
        usdToTargetRate = rate?.[targetKey];
      }

      if (usdToBdtRate && usdToTargetRate) break;
    }

    setValue('usdToBDTRate', usdToBdtRate);
    setValue('usdToTargetRate', usdToTargetRate);

    const bdt = parseFloat(usdToBdtRate);
    const target = parseFloat(usdToTargetRate);

    setValue(
      'targetToBdt',
      bdt > 0 && target > 0 ? (bdt / target).toFixed(4) : ''
    );
  };

  const getHelpingText = (field) => {
    if (!isRateLoaded) return;

    const isBDTField = field?.name === 'usdToBDTRate';

    let foundObj;

    if (isBDTField) {
      foundObj = conversionRate?.find(
        (item) => item?.currencyCode?.toLowerCase() === 'bdt'
      );
    } else {
      foundObj = conversionRate?.find(
        (item) => item?.currencyCode?.toLowerCase() !== 'bdt'
      );

      if (!foundObj) {
        foundObj = conversionRate?.find(
          (item) => item?.currencyCode?.toLowerCase() === 'bdt'
        );
      }
    }

    return foundObj?.isFallbackRate
      ? `Available rate from ${dateFormatter(foundObj?.conversionDate)}`
      : null;
  };

  return {
    conversionRate,
    isRateLoaded,
    isRateTypeSelected,
    initialRatesRef,
    resetCurrencyFields,
    handleCurrencyCategory,
    getHelpingText
  };
}
