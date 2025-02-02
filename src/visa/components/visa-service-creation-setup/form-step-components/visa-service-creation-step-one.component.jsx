import React, { useEffect, useState } from 'react';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { AppCardHeader } from '../../../../shared/components/card/CardHeader';
import FormLabel from '../../../../shared/components/FormLabel';
import {
  CustomAdvanceSelect,
  CustomConfirmationCheck,
  CustomInput,
  CustomSelect
} from '../../../../shared/hook-form-components/index';
import { useDebounce } from '../../../../shared/hooks/useDebounce';
import CustomLoader from '../../../../flight/components/SharedLayouts/Loader';

export const VisaServiceCreationStepOne = ({
  formData,
  setFormData,
  state,
  control,
  setValue,
  clearErrors,
  errors
}) => {
  const [inheritFromText, setInheritFromText] = useState('');
  const [inheritedFromId, setInheritedFromId] = useState(null);
  const [inheritFromChanged, setInheritFromChanged] = useState(true);
  const [countryId, setCountryId] = useState('');

  const debouncedSearchTerm = useDebounce(inheritFromText, 500);

  const setFormFunction = (item, updateVisaCountryId = true) => {
    setCountryId(item?.visaCountryId);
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
      updateVisaCountryId
        ? setValue('visaCountryId', item.visaCountryId)
        : setValue('visaCountryId', '');
    }
    setValue('isActive', item.isActive);
    setValue('applicationGuideline', item.applicationGuideline);
    setValue('whoCanApply', item.whoCanApply);
    setValue('requiredDocuments', item.requiredDocuments);
    setValue('additionalInformation', item.additionalInformation);
    setValue('policy', item.policy);

    // Clear all form errors after setting values
    clearErrors([
      'applicationGuideline',
      'whoCanApply',
      'requiredDocuments',
      'additionalInformation',
      'policy',
      'visaServiceName',
      'validity',
      'maxStay',
      'processingTime',
      'visaModeId',
      'visaTypeId',
      'visaEntryTypeId',
      'visaCountryId',
      'visaFeePerPerson',
      'serviceChargePerPerson'
    ]);
  };

  //api calls
  //visa service name
  const { data: inheritFromVisaNameList } = useGetQuery(
    ['inherit-from-dropdown', debouncedSearchTerm],
    `countryWiseVisaService/countryWiseVisaService/dropDown`,
    {
      select: (data) => data?.content
    },
    {
      visaServiceName: debouncedSearchTerm
    }
  );

  //visa service on change of inherit From
  const { isLoading: isVisaDataLoading } = useGetQuery(
    [`inherit-from + ${inheritedFromId}`],
    `countryWiseVisaService/${inheritedFromId}`,
    {
      onSuccess: (data) => {
        setFormFunction(data, inheritFromChanged);
      },
      enabled: !!inheritedFromId
    }
  );

  //country name
  const { data: countryList } = useGetQuery(
    [`country-name + ${countryId}`],
    `/visaInquiries/active/countryNames/DropDown`,
    {
      onSuccess: (res) => {}
    }
  );

  //entry type
  const { data: entryTypeList } = useGetQuery(
    ['entry-type'],
    'countryWiseVisaService/entryType/dropDown'
  );
  //visa type
  const { data: visaTypeList } = useGetQuery(
    ['visa-type'],
    'countryWiseVisaService/visaType/dropDown'
  );
  //visa mode
  const { data: visaModeList } = useGetQuery(
    ['visa-mode'],
    'countryWiseVisaService/visaMode/dropDown'
  );
  //sales channel
  const { data: salesChannelList } = useGetQuery(
    ['sales-channel'],
    'countryWiseVisaService/salesChannel/dropDown'
  );

  const handleContryChange = (e) => {
    setValue('visaCountryId', e);
    if (e) {
      clearErrors('visaCountryId');
    }
  };

  const handleInheritFrom = (v) => {
    setInheritedFromId(v?.id);
    setValue('inheritFrom', v);
    setInheritFromChanged(false);
  };

  const handleSearchVisaService = (newValue, action) => {
    if (action.action === 'input-change') {
      setInheritFromText(newValue);
    }
  };

  const handleBlurVisaService = () => {
    setInheritFromText('');
  };

  useEffect(() => {
    setInheritedFromId(state?.inheritFromId);
  }, [state?.inheritFromId]);

  useEffect(() => {
    if (!countryList) return;

    // state && !formData
    if ((state && !formData?.visaCountryId) || !inheritFromChanged) {
      setValue(
        'visaCountryId',
        countryList?.find((i) => i.id == countryId)
      );
    } else if ((state && formData) || (!state && formData)) {
      // state && formData
      setValue(
        'visaCountryId',
        countryList?.find((i) => i.id == formData?.visaCountryId)
      );
    }
  }, [countryList, countryId, state, formData, inheritFromChanged]);

  if (isVisaDataLoading && inheritedFromId)
    return (
      <div className="w-100 h-100 min-vh-100 d-flex justify-content-center align-items-center">
        <div className="d-flex flex-column p-5 bg-white rounded-lg">
          <CustomLoader />
          <p className="my-3 fs-4">Loading...</p>
        </div>
      </div>
    );

  return (
    <div>
      <div className="card">
        <AppCardHeader title="Visa Service Setup" />
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-lg-6 mb-sm-3">
              <CustomAdvanceSelect
                isRequired
                name="visaCountryId"
                control={control}
                label="Country name"
                onChange={handleContryChange}
                options={countryList}
              />
            </div>

            <div className="col-lg-6 mb-sm-3">
              <CustomAdvanceSelect
                name="inheritFrom"
                control={control}
                placeholder="Write Inherit From - Visa Service Name"
                label="Inherit From - Visa Service Name"
                options={inheritFromVisaNameList}
                onSearch={handleSearchVisaService}
                onChange={handleInheritFrom}
                onBlur={handleBlurVisaService}
                getOptionLabel={(option) => option?.displayName}
                getOptionValue={(option) => option?.id}
                isClearable
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-xl-6 mb-sm-3">
              <CustomInput
                isRequired
                name="visaServiceName"
                control={control}
                label="Visa Service Name"
                placeholder="Write Visa Service Name"
              />
            </div>
            <div className="col-xl-6 mb-sm-3">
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
            <div className="col-xl-6 mb-sm-3">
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
            <div className="col-xl-6 mb-sm-3">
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
            <div className="col-xl-6 mb-sm-3">
              <CustomInput
                isRequired
                name="validity"
                control={control}
                label="Validity"
                placeholder="Write Validity"
              />
            </div>
            <div className="col-xl-6 mb-sm-3">
              <CustomInput
                isRequired
                name="maxStay"
                control={control}
                label="Maximum Stay"
                placeholder="Write Maximum Stay"
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-xl-6 mb-sm-3">
              <CustomInput
                isRequired
                name="processingTime"
                control={control}
                label="Processing Time (In Days)"
                placeholder="Write Processing Time"
              />
            </div>
            <div className="col-xl-6 mb-sm-3">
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
              <div className="text-nowrap d-flex gap-2 align-items-center">
                <div className="col-lg-4">
                  <FormLabel title="Status" />
                </div>
                <div className="col-lg-6">
                  <CustomConfirmationCheck
                    name="isActive"
                    type="switch"
                    control={control}
                    hideLabel={true}
                    isSwitchSingleItem={true}
                    defaultValue={true}
                    options={[
                      { label: 'Active', value: true },
                      { label: 'Inactive', value: false }
                    ]}
                    fieldName="visa service"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

