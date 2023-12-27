import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { useForm } from 'react-hook-form';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import CurrencyList from '../../../utils/CurrencyList.json';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../common/CommonInputFields';
import CurrencyRateValidationSchema from '../validation/currencyrate-validation-schema';
import {
  fnBlockInvalidChar,
  fnFixTwoDecimal
} from '../../../utils/inputNumberValidator';

export const CreateorUpdateCurrencyRate = ({ closebtn, title, refetch }) => {
  // Get fetch dropdownyear
  const currencydropdownyear = API.currencydropdownyear;
  const { data, isLoading: IsLoading } = useGET(currencydropdownyear);

  const currencyData = Object.entries(CurrencyList).map(([code, name]) => ({
    name: name,
    code: code
  }));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(CurrencyRateValidationSchema),
    values: {
      currencyInformationId: data?.data[0]?.id,
      currencyCode: data?.data[0]?.code,
      currencyName: data?.data[0]?.name
    }
  });

  const { SUBMIT, UPDATE, CLEAR } = FORM_TEXTS;

  const getSelectedValue = (obj) => {
    setValue('currencyCode', obj?.code);
    setValue('currencyName', obj?.name);
  };

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closebtn();
  };

  //post CurrencyRate
  const AddCurrencyRate = API.AddCurrencyRate;
  const { mutate, isLoading } = usePost(AddCurrencyRate, onSuccess);

  const currencyDefaultCode = data?.data[0]?.code;

  const onSubmit = (data) => {
    delete data?.currencyName;
    data.rateAtBuy = parseFloat(data.rateAtBuy);
    data.rateAtSale = parseFloat(data.rateAtSale);

    data?.currencyCode ?? currencyDefaultCode;
    mutate(data);
  };

  return (
    <div className="row">
      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            action="#"
            method="post"
            onSubmit={handleSubmit(onSubmit)}>
            <div className="row px-5 d-flex align-items-center justify-content-center">
              <div className="col-xl-6">
                <div className="form-group mb-3 row ">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencyInformationId">
                    Currency Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <CommonInputFields
                      name={'currencyInformationId'}
                      placeholder="Select Currency Code"
                      required={true}
                      dataLabel="code"
                      dataValue="id"
                      options={data?.data}
                      type={'dropdown'}
                      control={control}
                      errors={errors}
                      getSelectedValue={getSelectedValue}
                    />
                  </div>
                </div>
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencyInformationId">
                    Currency Name
                  </label>
                  <div className="col-lg-6">
                    <CommonInputFields
                      name={'currencyName'}
                      placeholder="Select Currency Code"
                      type={'text'}
                      control={control}
                      errors={errors}
                      readOnly
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtBuy">
                    Buy Rate
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="number"
                      inputMode="decimal"
                      className="form-control"
                      id="val-rateAtBuy"
                      name="val-rateAtBuy"
                      placeholder="Enter Buy Rate"
                      {...register('rateAtBuy')}
                      step="0.01"
                      onKeyDown={fnBlockInvalidChar}
                      onChange={fnFixTwoDecimal}
                    />
                    {errors.rateAtBuy && (
                      <p className="text-danger m-0">
                        {errors.rateAtBuy.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtSale">
                    Sale Rate
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="number"
                      inputMode="decimal"
                      className="form-control"
                      id="val-rateAtSale"
                      name="val-rateAtSale"
                      placeholder="Enter Sale rate"
                      {...register('rateAtSale')}
                      step="0.01"
                      onKeyDown={fnBlockInvalidChar}
                      onChange={fnFixTwoDecimal}
                    />
                    {errors.rateAtSale && (
                      <p className="text-danger m-0">
                        {errors.rateAtSale?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                <button type="submit" className="btn btn-primary mt-2">
                  {title === CRUD_ACTION_TYPE.UPDATE ? UPDATE : SUBMIT}
                </button>
                <button
                  type="button"
                  className="btn btn-danger mt-2"
                  onClick={() => {
                    reset();
                    // setStartDate(today)
                  }}>
                  {CLEAR}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
