import { DevTool } from '@hookform/devtools';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CustomInput,
  CustomSelect
} from '../../../../tour/components/hook-form-components';
import { dataCountryList } from '../staticData';
import { defaultValues, schema } from './step-one-form-options';
// import { useVisaQuery } from '../../../visa-api/visaQueryClient';

export const VisaServiceCreationStepOne = ({
  formData = {},
  setFormData = () => {},
  nextStep = () => {}
}) => {
  const { register, control, errors } = useForm({
    mode: 'all',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  const paymentVariableDefaults = {
    perPersonVisaFee: null,
    perPersonServiceCharge: null,
    perPersonPriceInWeb: null
  };
  const [paymentVariables, setPaymentVariables] = useState(
    paymentVariableDefaults
  );

  // const { data: dataCountryList } = useVisaQuery(
  //   'visa_country_list',
  //   ``,
  //   {
  //     select: (data) => data?.map(item => ({ label: item?.name, value: item?.id })),
  //     refetchOnMount: true
  //   }
  // );

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="fw-bold">Visa Service Setup</h4>
        <div className="text-nowrap d-flex align-items-center">
          <label
            className="col-form-label user-select-none text-dark fw-bold"
            htmlFor="visaStatus">
            Status
          </label>
          <div className="form-check form-switch">
            <input
              {...register('visaStatus')}
              style={{ marginLeft: '-20px' }}
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="visaStatus"
            />
            {errors && (
              <p className="text-danger m-0">{errors?.visaStatus?.message}</p>
            )}
          </div>
        </div>
      </div>
      <div className="card-body">
        <form noValidate>
          <div className="row mb-3">
            <div className="col-lg-6">
              <CustomSelect
                isRequired
                name="country"
                control={control}
                label="Country name"
                options={dataCountryList?.map((country) => ({
                  label: country?.name,
                  value: country?.id
                }))}
              />
            </div>

            <div className="col-lg-6">
              <CustomSelect
                name="inheritFrom"
                control={control}
                label="Inherit From - Visa Service Name"
                options={dataCountryList?.map((country) => ({
                  label: country?.name,
                  value: country?.id
                }))}
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-xl-6">
              <CustomInput
                isRequired
                name="visaServiceName"
                control={control}
                label="Visa Service Name"
                placeholder="Visa Service Name"
              />
            </div>
            <div className="col-xl-6">
              <CustomSelect
                isRequired
                name="visaMode"
                control={control}
                label="Visa Mode"
                options={dataCountryList?.map((country) => ({
                  label: country?.name,
                  value: country?.id
                }))}
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-xl-6">
              <CustomSelect
                isRequired
                name="visaType"
                control={control}
                label="Visa Type"
                options={dataCountryList?.map((country) => ({
                  label: country?.name,
                  value: country?.id
                }))}
              />
            </div>
            <div className="col-xl-6">
              <CustomSelect
                isRequired
                name="entryType"
                control={control}
                label="Entry Type"
                options={dataCountryList?.map((country) => ({
                  label: country?.name,
                  value: country?.id
                }))}
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-xl-6">
              <CustomInput
                isRequired
                name="validity"
                control={control}
                label="Validity (In Days)"
                placeholder="Select Validity"
              />
            </div>
            <div className="col-xl-6">
              <CustomInput
                isRequired
                name="maximumStay"
                control={control}
                label="Maximum Stay (In Days)"
                placeholder="Select Maximum Stay"
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-xl-6">
              <CustomInput
                isRequired
                name="processingTime"
                control={control}
                label="Processing Time (In Days)"
                placeholder="Write Processing Time"
              />
            </div>
            <div className="col-xl-6">
              <CustomSelect
                isRequired
                name="salesChannel"
                control={control}
                label="Sales Channel"
                options={dataCountryList?.map((country) => ({
                  label: country?.name,
                  value: country?.id
                }))}
              />
            </div>
          </div>
          <DevTool control={control} placement="bottom-left" />
        </form>
      </div>
    </div>
  );
};
