import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';

import CommonInputFields from '../../common/CommonInputFields';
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
import { allowOnlyNumber } from '../../../utils/commonFunc';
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

  const selectedDate = useWatch({ control, name: 'conversionDate' });
  const previousDate = useWatch({ control, name: 'sameAsPrevious' });

  // const handleCheckbox = (data) => console.log(data);

  const convertedParams = useMemo(() => {
    let url = `?ConversionDate=${formatDate(selectedDate || today)}`;

    if (!!previousDate) {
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
        data.data.map((curr) => ({
          branchName: curr?.branchName,
          currencyCode: curr?.currencyCode,
          branchId: curr?.branchId,
          currencyId: curr?.currencyId,
          conversionDate: curr?.conversionDate,
          toUSD: curr?.toUSD ?? '',
          toBDT: curr?.toBDT ?? ''
        }))
      );
    }
  }, [data, replace]);

  const handleReset = () => {
    fields.forEach((_, index) => {
      setValue(`rates.${index}.toUSD`, 0);
      setValue(`rates.${index}.toBDT`, 0);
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

  const onSubmit = (data) => {
    const formData =
      data?.rates?.length > 0
        ? data?.rates?.map(({ currencyId, branchId, toUSD, toBDT }) => ({
            conversionDate: formatDate(data?.conversionDate),
            currencyId,
            branchId,
            toUSD: parseFloat(toUSD),
            toBDT: parseFloat(toBDT)
          }))
        : [];

    // console.log(formData);
    if (formData?.length > 0) mutate(formData);
  };

  const handleDecimalInputs = (e) => {
    let input = e.target.value;
    input = input
      .replace(/[^\d.]/g, '')
      .replace(/^(\d*\.)(.*)$/, (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`);
    const parts = input.split('.');
    if (parts[0].length > 13) {
      parts[0] = parts[0].slice(0, 13);
    }
    if (parts[1] && parts[1].length > 3) {
      parts[1] = parts[1].slice(0, 3);
    }
    e.target.value = parts.join('.');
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
                      // dateOnly={false}
                      // disabledOkBtn={false}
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
                <h4 className="card-title">Branch Currency Rates</h4>
              </div>
              <div className="card-body">
                <Table className="table table-bordered">
                  <thead className="thead-primary">
                    <tr>
                      <th className="text-center">SL</th>
                      <th className="text-center">Branch Name</th>
                      <th className="text-center">Currency Code</th>
                      <th className="text-center">Conversion Date</th>
                      <th className="text-center">To USD</th>
                      <th className="text-center">To BDT</th>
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
                              <td>{curr?.branchName || ''}</td>
                              <td className="text-center">
                                {curr?.currencyCode || ''}
                              </td>
                              <td className="text-center">
                                {formatDateWithTime12H(curr?.conversionDate)}
                              </td>
                              <td>
                                <CommonInputFields
                                  type="text"
                                  name={`rates.${index}.toUSD`}
                                  control={control}
                                  noBottomMargin
                                  placeholder="0.000"
                                  onKeyPress={allowOnlyNumber}
                                  onChangeCustom={handleDecimalInputs}
                                  errors={errors}
                                  nestedData
                                />
                              </td>
                              <td>
                                <CommonInputFields
                                  type="text"
                                  name={`rates.${index}.toBDT`}
                                  control={control}
                                  noBottomMargin
                                  placeholder="0.000"
                                  onKeyPress={allowOnlyNumber}
                                  onChangeCustom={handleDecimalInputs}
                                  errors={errors}
                                  nestedData
                                />
                              </td>
                            </tr>
                          ))}
                        </>
                      ) : (
                        <TableNoDataFound
                          colSpan={6}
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
                      variant="primary"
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

