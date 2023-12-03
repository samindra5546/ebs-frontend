import { DevTool } from '@hookform/devtools';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  CustomInput,
  CustomSelect
} from '../../../../tour/components/hook-form-components';
import { dataCountryList } from '../staticData';
import { defaultValues, schema } from './step-one-form-options';
import { Button } from 'react-bootstrap';
import { useVisaQuery } from '../../../visa-api/visaQueryClient';
// import { useVisaQuery } from '../../../visa-api/visaQueryClient';

export const VisaServiceCreationStepOne = ({
  button2Ref,
  formData = {},
  setFormData = () => {},
  nextStep = () => {}
}) => {
  const [inheritFromText, setInheritFromText] = useState('');

  const { register, handleSubmit, control, errors } = useForm({
    mode: 'all',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });


  //api calls
  //visa service name
  const {
    data: inheritFromVisaNameList,
    isLoading: inheritFromVisaNameListLoading,
    refetch: inheritFromVisaNameRefetch
  } = useVisaQuery(
    [`inherit-from + ${inheritFromText}`],
    `countryWiseVisaService/countryWiseVisaService/dropDown?searchText=${inheritFromText}`,
    {
      onSuccess: (data) => {}
    }
  );
  //country type
  const {
    data: countryList,
    isLoading: countryLoading,
    refetch: countryRefetch
  } = useVisaQuery(
    [`country-type`],
    `countryWiseVisaService/visaCountry/dropDown`,
    {
      onSuccess: (data) => {}
    }
  );
  //entry type
  const {
    data: entryTypeList,
    isLoading: entryTypeLoading,
    refetch: entryTypeRefetch
  } = useVisaQuery(
    [`entry-type`],
    `countryWiseVisaService/entryType/dropDown`,
    {
      onSuccess: (data) => {}
    }
  );
  //visa type
  const {
    data: visaTypeList,
    isLoading: visaTypeLoading,
    refetch: visaTypeRefetch
  } = useVisaQuery([`visa-type`], `countryWiseVisaService/visaType/dropDown`, {
    onSuccess: (data) => {}
  });
  //visa mode
  const {
    data: visaModeList,
    isLoading: visaModeLoading,
    refetch: visaModeRefetch
  } = useVisaQuery([`visa-mode`], `countryWiseVisaService/visaMode/dropDown`, {
    onSuccess: (data) => {}
  });
  //sales channel
  const {
    data: salesChannelList,
    isLoading: salesChannelLoading,
    refetch: salesChannelRefetch
  } = useVisaQuery(
    [`sales-channel`],
    `countryWiseVisaService/salesChannel/dropDown`,
    {
      onSuccess: (data) => {}
    }
  );

  const [visaStatus] = useWatch({ control, name: ['visaStatus'] });

  const feeDefaults = {
    perPersonVisaFee: null,
    perPersonServiceCharge: null,
    perPersonPriceInWeb: null
  };
  const [feeValues, setFeeValues] = useState(feeDefaults);

  // const { data: dataCountryList } = useVisaQuery(
  //   'visa_country_list',
  //   ``,
  //   {
  //     select: (data) => data?.map(item => ({ label: item?.name, value: item?.id })),
  //     refetchOnMount: true
  //   }
  // );
  useEffect(() => {
    const perPersonVisaFee = parseFloat(feeValues?.perPersonVisaFee) || 0;
    const perPersonServiceCharge =
      parseFloat(feeValues?.perPersonServiceCharge) || 0;

    if (perPersonVisaFee || perPersonServiceCharge) {
      setFeeValues((prev) => ({
        ...prev,
        perPersonPriceInWeb: perPersonVisaFee + perPersonServiceCharge
      }));
    }
  }, [feeValues?.perPersonVisaFee, feeValues?.perPersonServiceCharge]);

  const onSubmit = handleSubmit((value) => {
    console.log(
      '📢[visa-service-creation-step-one.component.jsx:58]: value: ',
      value
    );
  });

  return (
    <div>
      <div className="card">
        <form onSubmit={onSubmit} noValidate>
          <div className="card-header">
            <h4 className="fw-bold">Visa Service Setup</h4>
            <div className="text-nowrap d-flex align-items-center">
              <label
                role="button"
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
                  <p className="text-danger m-0">
                    {errors?.visaStatus?.message}
                  </p>
                )}
              </div>
              <div
                className="ms-2 fs-6 user-select-none fw-bold"
                style={{ width: '4rem' }}>
                {visaStatus ? 'Active' : 'Inactive'}
              </div>
            </div>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  isRequired
                  name="country"
                  control={control}
                  label="Country name"
                  options={countryList?.map((country) => ({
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
                  options={inheritFromVisaNameList?.map((country) => ({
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
                  options={visaModeList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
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
                  options={entryTypeList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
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
                  options={salesChannelList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
            </div>
            <Button
              style={{ display: 'none' }}
              ref={button2Ref}
              onClick={() => {
                console.log('first');
              }}
              type="submit">
              {' '}
              jfnfdn
            </Button>
            <DevTool control={control} placement="bottom-left" />
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="fw-bold">Payment Details</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-12 col-lg-10 offset-lg-1 col-xl-9 offset-xl-2 d-flex flex-column align-items-end">
              <div className="col-12">
                <div className="form-group row mb-2">
                  <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                    <label
                      style={{ alignSelf: 'flex-start' }}
                      htmlFor="visaFee"
                      className="mb-0 form-label fw-bold text-dark">
                      Visa Fee (Per Person)
                      <span className="text-danger">&nbsp;*</span> :
                    </label>
                  </div>
                  <div className="col-4" style={{ fontSize: '1rem' }}>
                    <div className="d-flex align-items-start">
                      <input
                        type="number"
                        className="form-control text-end text-bold"
                        id="visaFee"
                        value={feeValues?.perPersonVisaFee}
                        onChange={(e) =>
                          setFeeValues((prev) => ({
                            ...prev,
                            perPersonVisaFee: e.currentTarget?.value
                          }))
                        }
                      />
                      <strong
                        className="text-end mt-2"
                        style={{ width: '5ch' }}>
                        BDT
                      </strong>
                    </div>
                    {/* TODO - Show Errors */}
                  </div>
                </div>

                <div className="form-group row mb-2">
                  <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                    <label
                      style={{ alignSelf: 'flex-start' }}
                      htmlFor="serviceCharge"
                      className="mb-0 form-label fw-bold text-dark">
                      Service Charge (Per Person)
                      <span className="text-danger">&nbsp;*</span> :
                    </label>
                  </div>
                  <div className="col-4" style={{ fontSize: '1rem' }}>
                    <div className="d-flex align-items-start">
                      <input
                        type="number"
                        className="form-control text-end text-bold"
                        id="serviceCharge"
                        value={feeValues?.perPersonServiceCharge}
                        onChange={(e) =>
                          setFeeValues((prev) => ({
                            ...prev,
                            perPersonServiceCharge: e.currentTarget?.value
                          }))
                        }
                      />
                      <strong
                        className="text-end mt-2"
                        style={{ width: '5ch' }}>
                        BDT
                      </strong>
                    </div>
                    {/* TODO - Show Errors */}
                  </div>
                </div>

                <div className="form-group row mb-2">
                  <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                    <label className="mb-0 form-label fw-bold text-dark">
                      Per Person price in Web :
                    </label>
                  </div>
                  <div
                    className="col-4 d-flex align-items-center"
                    style={{ fontSize: '1rem', cursor: 'default' }}>
                    <div
                      className="form-control fs-6 d-flex align-items-center justify-content-end text-truncate"
                      style={{ backgroundColor: '#e9ecef' }}>
                      {feeValues?.perPersonPriceInWeb}
                    </div>
                    <strong className="text-end" style={{ width: '5ch' }}>
                      BDT
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
