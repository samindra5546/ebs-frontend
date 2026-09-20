import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import { notifySuccess } from '@accounting/utils/customToast';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import useIATARate, {
  BANK_RATE_FIELD,
  IATA_RATE_FIELD
} from '@accounting/hooks/useIATARate';
import usePost from '../../../hooks/use-post.hook';

import CommonInputFields from '../../common/CommonInputFields';
import { checkForConfirmation } from '../../../utils/other-text';
import CurrencyRateValidationSchema from '../validation/currencyrate-validation-schema';
import AccPageTitle from '../../common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import formatDate from '../../../utils/formatDate';
import { Button, Table } from 'react-bootstrap';
import TableNoDataFound from '../../common/TableNoDataFound';
import TableLoaderSkeleton from '../../../../shared/components/table/TableLoaderSkeleton';
import {
  // formatDateTimeWithUTC,
  formatDateWithTime12H
} from '../../../utilities/acc_dateFormatter';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '../../../utils/commonFunc';
import { useNavigate } from 'react-router-dom';

const { CONFIG_TITLE_TXT, CURRENCY_RATE_CREATE_TXT } = BREADCRUMB_TEXT.config;

const CreateOrUpdateCurrencyRate = () => {
  const navigate = useNavigate();
  const today = new Date();

  const {
    handleSubmit,
    setValue,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    defaultValues: {
      rates: [],
      conversionDate: today
    },
    resolver: yupResolver(CurrencyRateValidationSchema)
  });

  const { fields, replace } = useFieldArray({
    control,
    name: 'rates'
  });

  const { showIATARate } = useIATARate();

  // Must equal the number of <th> rendered below: SL, USD, Currency Code,
  // Conversion Date, Bank Rate (+ IATA Rate). Full-width rows span it.
  const columnCount = showIATARate ? 6 : 5;

  const selectedDate = useWatch({ control, name: 'conversionDate' });

  const watchedRates = useWatch({ control, name: 'rates' });

  /**
   * With no separate IATA rate the two figures are by definition the same, so
   * the hidden IATA value tracks whatever is typed into Bank.
   *
   * This is not cosmetic - the submit filter below keeps a row only when
   * `bank > 0 && iata > 0`. Hiding the input without mirroring would leave IATA
   * at its "0.00" seed, so EVERY row would be silently dropped from the payload
   * and the save would appear to do nothing. Mirroring also keeps the request
   * byte-identical: `usdToTargetRateIATA` still goes out, carrying the Bank
   * figure, exactly as company setup already sends it.
   */
  useEffect(() => {
    if (showIATARate) return;

    (watchedRates ?? []).forEach((row, index) => {
      const bank = row?.[BANK_RATE_FIELD] ?? '';
      if (String(row?.[IATA_RATE_FIELD] ?? '') === String(bank)) return;

      setValue(`rates.${index}.${IATA_RATE_FIELD}`, bank, {
        shouldDirty: true
      });
    });
  }, [showIATARate, watchedRates, setValue]);
  const previousDate = useWatch({ control, name: 'sameAsPrevious' });

  /**
   * `IsAllCurrencies=true` is a BASE param - always sent, never conditional.
   *
   * Without it GetConversionRate answers with only a subset, so currencies the
   * company can set a rate for were missing from this table entirely and there
   * was no way to enter one. This screen is the rate SETUP grid, so it wants
   * every currency; note it passes no `CurrencyId` at all, unlike the
   * voucher-entry callers.
   *
   * Scoped to this call site deliberately: `useVoucherRateFields.js`,
   * `MultiVoucher365.jsx` and `Journals.old.jsx` all query the same endpoint
   * with `CurrencyId=<active branch>` and are meant to stay branch-scoped -
   * see rateInformation.js on how those rows are resolved. Do NOT lift this
   * param into API.GetConversionRate.
   *
   * ConversionDate / IsPreviousRate keep working exactly as before.
   */
  const convertedParams = useMemo(() => {
    let url = `?IsAllCurrencies=true&ConversionDate=${formatDate(
      selectedDate || today
    )}`;

    if (previousDate) {
      url = `${url}&IsPreviousRate=true`;
    }

    return url;
  }, [selectedDate, previousDate]);

  const { data, isLoading: IsLoading } = useGET(
    `${API.GetConversionRate}${convertedParams}`
  );

  useEffect(() => {
    if (data?.data?.length > 0) {
      replace(
        data?.data?.map((curr) => ({
          branchName: curr?.branchName,
          currencyCode: curr?.currencyCode,
          branchId: curr?.branchId,
          currencyId: curr?.currencyId,
          conversionDate: curr?.conversionDate,
          usdToTargetRateBank: curr?.usdToTargetRateBank ?? '0.00',
          usdToTargetRateIATA: curr?.usdToTargetRateIATA ?? '0.00'
        }))
      );
    }
  }, [data, replace]);

  const handleReset = () => {
    fields.forEach((_, index) => {
      setValue(`rates.${index}.usdToTargetRateBank`, '0.00');
      setValue(`rates.${index}.usdToTargetRateIATA`, '0.00');
    });
    clearErrors('rates');
  };

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    handleReset();
    navigate(-1);
  };

  //post CurrencyRate
  const AddCurrencyRate = API.AddCurrencyRate;
  const { mutate, isLoading: mutationInProgress } = usePost(
    AddCurrencyRate,
    onSuccess
  );

  const onSubmit = async (formValues) => {
    const originalRatesByCurrencyId = new Map(
      (data?.data ?? []).map((curr) => [curr?.currencyId, curr])
    );

    const unchangedCurrencyNotices = [];

    const formData =
      formValues?.rates?.length > 0
        ? formValues.rates
            .filter(
              ({ currencyId, usdToTargetRateBank, usdToTargetRateIATA }) => {
                const bank = parseFloat(usdToTargetRateBank);
                const iata = parseFloat(usdToTargetRateIATA);
                const isValid = bank > 0 && iata > 0;

                if (!isValid) {
                  const original = originalRatesByCurrencyId.get(currencyId);
                  const originalBank = parseFloat(
                    original?.usdToTargetRateBank
                  );
                  const originalIata = parseFloat(
                    original?.usdToTargetRateIATA
                  );

                  if (originalBank > 0 || originalIata > 0) {
                    unchangedCurrencyNotices.push(
                      `<li><strong>${original?.currencyCode}</strong> — Bank: ${originalBank > 0 ? originalBank.toFixed(5) : '0.00000'}, IATA: ${originalIata > 0 ? originalIata.toFixed(5) : '0.00000'}</li>`
                    );
                  }
                }

                return isValid;
              }
            )
            .map(
              ({ currencyId, usdToTargetRateBank, usdToTargetRateIATA }) => ({
                conversionDate: formatDate(formValues?.conversionDate),
                currencyId,
                usdToTargetRateBank: parseFloat(usdToTargetRateBank),
                usdToTargetRateIATA: parseFloat(usdToTargetRateIATA)
              })
            )
        : [];

    if (unchangedCurrencyNotices.length > 0) {
      const confirmed = await checkForConfirmation({
        title: 'Some rates will remain unchanged',
        msg:
          'The following currencies have a rate set to 0 (or left blank), ' +
          'so they will <strong>not</strong> be updated and will keep their ' +
          `current value:<br/><ul style="text-align:left; margin-top:10px;">${unchangedCurrencyNotices.join('')}</ul>` +
          'Do you want to continue and save the rest?',
        isWarning: true,
        confirmButtonText: 'Yes, continue'
      });

      if (!confirmed) return;
    }

    if (formData?.length > 0) mutate(formData);
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={CURRENCY_RATE_CREATE_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <form method="post" onSubmit={handleSubmit(onSubmit)}>
            <div className="card">
              <div className="card-body">
                <h4 className="card-title">Conversion Setting</h4>
                <div className="row">
                  <div className="col-md-12 col-lg-6">
                    <CommonInputFields
                      label="Conversion Date"
                      type="datePicker"
                      name={`conversionDate`}
                      control={control}
                      noBottomMargin
                      required
                      max={new Date()}
                    />
                  </div>
                  <div className="col-md-12 col-lg-3">
                    <CommonInputFields
                      text="Same As previous Date"
                      type="checkbox"
                      name={`sameAsPrevious`}
                      control={control}
                      noBottomMargin
                      // onChange={handleCheckbox}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Currency Rates</h4>
              </div>
              <div className="card-body">
                <Table className="table table-bordered">
                  <thead className="thead-primary">
                    <tr>
                      <th className="text-center">SL</th>
                      <th className="text-center">USD - $</th>
                      <th className="text-center">Currency Code</th>
                      <th className="text-center">Conversion Date</th>
                      <th className="text-center">Bank Rate</th>
                      {showIATARate && (
                        <th className="text-center">IATA Rate</th>
                      )}
                    </tr>
                  </thead>

                  {IsLoading ? (
                    <TableLoaderSkeleton rowCount={10} />
                  ) : (
                    <tbody>
                      {fields?.length > 0 ? (
                        <>
                          {fields?.map((curr, index) => (
                            <tr key={curr?.id}>
                              <td>{index + 1}</td>
                              {index === 0 ? (
                                <td
                                  rowSpan={fields?.length}
                                  className="text-center">
                                  1 USD =
                                </td>
                              ) : null}

                              <td className="text-center">
                                {curr?.currencyCode || ''}
                              </td>
                              <td className="text-center">
                                {formatDateWithTime12H(curr?.conversionDate)}
                              </td>
                              <td>
                                <CommonInputFields
                                  type="text"
                                  name={`rates.${index}.usdToTargetRateBank`}
                                  control={control}
                                  noBottomMargin
                                  placeholder="0.00000"
                                  onKeyPress={allowOnlyNumber}
                                  onChangeCustom={handleDecimalInputs}
                                  errors={errors}
                                  nestedData
                                />
                              </td>
                              {showIATARate && (
                                <td>
                                  <CommonInputFields
                                    type="text"
                                    name={`rates.${index}.usdToTargetRateIATA`}
                                    control={control}
                                    noBottomMargin
                                    placeholder="0.00000"
                                    onKeyPress={allowOnlyNumber}
                                    onChangeCustom={handleDecimalInputs}
                                    errors={errors}
                                    nestedData
                                  />
                                </td>
                              )}
                            </tr>
                          ))}
                          {errors.rates?.root?.message && (
                            <tr>
                              <td
                                colSpan={columnCount}
                                className="text-center text-danger">
                                {errors.rates?.root?.message}
                              </td>
                            </tr>
                          )}
                        </>
                      ) : (
                        <TableNoDataFound
                          colSpan={columnCount}
                          title="No data added yet"
                          messageType="primary"
                        />
                      )}
                    </tbody>
                  )}
                </Table>

                {data?.data?.length > 0 && (
                  <div className="d-flex justify-content-center gap-3">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={handleReset}
                      disabled={mutationInProgress}>
                      Clear
                    </Button>
                    <Button
                      type="submit"
                      variant="success"
                      disabled={mutationInProgress}>
                      Save
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </Fragment>
  );
};

export default CreateOrUpdateCurrencyRate;
