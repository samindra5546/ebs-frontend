import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  CustomInput,
  CustomSelect
} from '../../../../tour/components/hook-form-components';
import { Button } from 'react-bootstrap';
import { useVisaQuery } from '../../../visa-api/visaQueryClient';
import { schema } from './step-one-form-options';
import CustomSearchable from '../../../../tour/components/hook-form-components/CustomSearchable';
import { useDebounce } from '../../../hooks/useDebounce';

export const VisaServiceCreationStepOne = ({
  buttonstep1Ref,
  formData,
  setFormData,
  nextStep,
  state
}) => {
  const [inheritFromText, setInheritFromText] = useState('');
  const [inheritedFromId, setInheritedFromId] = useState(null);

  const debouncedSearchTerm = useDebounce(inheritFromText, 500);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
    setValue
  } = useForm({
    mode: 'all',
    defaultValues: formData,
    resolver: yupResolver(schema)
  });

  const setFormFunction = (item) => {
    setValue('visaServiceName', item.visaServiceName);
    setValue('validity', item.validity);
    setValue('maxStay', item.maxStay);
    setValue('disclaimer', item.disclaimer);
    setValue('processingTime', item.processingTime);
    setValue('salesChannel', item.salesChannel);
    setValue('visaFeePerPerson', item.visaFeePerPerson);
    setValue('serviceChargePerPerson', item.serviceChargePerPerson);
    setValue('totalChargePerPersonInWeb', item.totalChargePerPersonInWeb);
    setValue('visaModeId', item.visaModeId);
    setValue('visaTypeId', item.visaTypeId);
    setValue('visaEntryTypeId', item.visaEntryTypeId);
    {
      state && setValue('visaCountryId', item.visaCountryId);
    }
    setValue('isActive', item.isActive);
    setValue('applicationGuideline', item.applicationGuideline);
    setValue('whoCanApply', item.whoCanApply);
    setValue('requiredDocuments', item.requiredDocuments);
    setValue('additionalInformation', item.additionalInformation);
    setValue('policy', item.policy);
    setFeeValues({
      serviceChargePerPerson: item.serviceChargePerPerson,
      visaFeePerPerson: item.visaFeePerPerson,
      totalChargePerPersonInWeb: item.totalChargePerPersonInWeb
    });
  };

  //api calls
  //visa service name
  const {
    data: inheritFromVisaNameList,
    isLoading: inheritFromVisaNameListLoading,
    refetch: inheritFromVisaNameRefetch
  } = useVisaQuery(
    [`inherit-from-dropdown + ${debouncedSearchTerm}`],
    `countryWiseVisaService/countryWiseVisaService/dropDown`,
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    },
    debouncedSearchTerm
      ? {
          searchText: debouncedSearchTerm
        }
      : null
  );

  //visa service on change of inherit From
  const {
    data: visaServicedataOnInheritedFrom,
    isLoading: visaServiceOnInheritedFromLoading,
    refetch: visaServiceOnInheritedFromRefetch
  } = useVisaQuery(
    [`inherit-from + ${inheritedFromId}`],
    `countryWiseVisaService/${inheritedFromId}`,
    {
      onSuccess: (data) => {
        setFormFunction(data);
      },
      enabled: !!inheritedFromId
    }
  );
  //country name
  const {
    data: countryList,
    isLoading: countryLoading,
    refetch: countryRefetch
  } = useVisaQuery(
    [`country-name`],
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

  const [isActive] = useWatch({ control, name: ['isActive'] });

  const feeDefaults = {
    visaFeePerPerson: 0,
    serviceChargePerPerson: 0,
    totalChargePerPersonInWeb: 0
  };
  const [feeValues, setFeeValues] = useState(feeDefaults);

  useEffect(() => {
    const visaFeePerPerson = parseFloat(feeValues?.visaFeePerPerson) || 0;
    const serviceChargePerPerson =
      parseFloat(feeValues?.serviceChargePerPerson) || 0;

    if (visaFeePerPerson || serviceChargePerPerson) {
      setFeeValues((prev) => ({
        ...prev,
        totalChargePerPersonInWeb: visaFeePerPerson + serviceChargePerPerson
      }));
      setValue(
        'totalChargePerPersonInWeb',
        visaFeePerPerson + serviceChargePerPerson
      );
    }
  }, [feeValues?.visaFeePerPerson, feeValues?.serviceChargePerPerson]);

  const onSubmit = (value) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      ...value
    }));
    nextStep();
  };

  const handleInheritFrom = (v, action, e) => {
    console.log(v, action, e);

    setInheritedFromId(v?.value);
    setValue('inheritFrom', v);

    // visaServiceOnInheritedFromRefetch();
  };

  useEffect(() => {
    setInheritedFromId(state?.inheritFromId);
  }, []);

  return (
    <div>
      <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="fw-bold">Visa Service Setup</h4>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  isRequired
                  name="visaCountryId"
                  control={control}
                  label="Country name"
                  options={countryList?.map((country) => ({
                    label: country?.name,
                    value: country?.id
                  }))}
                />
              </div>

              <div className="col-lg-6">
                <CustomSearchable
                  name="inheritFrom"
                  control={control}
                  placeholder="Write Inherit From - Visa Service Name"
                  label="Inherit From - Visa Service Name"
                  options={inheritFromVisaNameList}
                  handleChange={handleInheritFrom}
                  handleSearch={(value, action) => setInheritFromText(value)}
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
                  placeholder="Write Visa Service Name"
                />
              </div>
              <div className="col-xl-6">
                <CustomSelect
                  isRequired
                  placeholder="Select Mode"
                  name="visaModeId"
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
                  placeholder="Select Visa Type"
                  name="visaTypeId"
                  control={control}
                  label="Visa Type"
                  options={visaTypeList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
              <div className="col-xl-6">
                <CustomSelect
                  isRequired
                  placeholder="Select Entry Type"
                  name="visaEntryTypeId"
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
                  placeholder="Write Validity"
                />
              </div>
              <div className="col-xl-6">
                <CustomInput
                  isRequired
                  name="maxStay"
                  control={control}
                  label="Maximum Stay (In Days)"
                  placeholder="Write Maximum Stay"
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
                  placeholder="Select Sales Channel"
                  options={salesChannelList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6">
                <CustomInput
                  name="disclaimer"
                  control={control}
                  label="Disclaimer"
                  placeholder="Write Disclaimer"
                />
              </div>
              <div className="col-xl-6">
                <div className="text-nowrap d-flex align-items-center d-flex gap-2 align-items-center">
                  <label
                    role="button"
                    className="col-lg-4 col-form-label user-select-none text-dark fw-bold"
                    htmlFor="isActive">
                    Status
                  </label>
                  <div className="col-lg-6 form-check form-switch">
                    <input
                      defaultChecked={
                        getValues('isActive') != undefined
                          ? getValues('isActive')
                          : true
                      }
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                      {...register('isActive')}
                    />
                    <label htmlFor="isActive" className="form-check-label mx-2">
                      {getValues('isActive') == true ? 'Active' : 'Inactive'}
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <Button
              style={{ display: 'none' }}
              ref={buttonstep1Ref}
              onClick={() => {}}
              type="submit">
              {' '}
              Submit
            </Button>
            {/* <DevTool control={control} placement="bottom-left" /> */}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h4 className="fw-bold">Payment Details</h4>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-12 col-lg-10 col-xl-9 offset-lg-2 offset-xl-3 d-flex flex-column align-items-end">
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
                          min={0}
                          max={9999999}
                          className="form-control text-end text-bold"
                          {...register('visaFeePerPerson')}
                          id="visaFee"
                          // value={feeValues?.visaFeePerPerson}
                          onChange={(e) =>
                            setFeeValues((prev) => ({
                              ...prev,
                              visaFeePerPerson: e.target?.value
                            }))
                          }
                        />

                        <strong
                          className="text-end mt-2"
                          style={{ width: '5ch' }}>
                          BDT
                        </strong>
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.visaFeePerPerson?.message}
                        </p>
                      )}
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
                          min={0}
                          {...register('serviceChargePerPerson')}
                          className="form-control text-end text-bold"
                          id="serviceCharge"
                          // value={feeValues?.serviceChargePerPerson}
                          onChange={(e) =>
                            setFeeValues((prev) => ({
                              ...prev,
                              serviceChargePerPerson: e.target?.value
                            }))
                          }
                        />

                        <strong
                          className="text-end mt-2"
                          style={{ width: '5ch' }}>
                          BDT
                        </strong>
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.serviceChargePerPerson?.message}
                        </p>
                      )}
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
                      <input
                        readOnly
                        type="number"
                        id="totalChargePerPersonInWeb"
                        {...register('totalChargePerPersonInWeb')}
                        className="form-control fs-6 d-flex align-items-center justify-content-end text-truncate"
                        style={{ backgroundColor: '#e9ecef' }}
                        // value={feeValues?.totalChargePerPersonInWeb}
                      />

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
      </form>
    </div>
  );
};
