import React from 'react';
import {
  CustomInput,
  CustomAmountInput,
  CustomSelect,
  CustomSearchable,
  FormInput
} from '../../../shared/hook-form-components';
import { Button } from 'react-bootstrap';

import { useForm } from 'react-hook-form';

const LocationSetup = () => {
  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
    setValue
  } = useForm({
    mode: 'all'
    // defaultValues: formData,
    // resolver: yupResolver(schema)
  });

  //onSubmit
  const onSubmit = (value) => {
    console.log({ value });
    // setFormData((prevFormData) => ({
    //   ...prevFormData,
    //   ...value
    // }));
    // nextStep();
  };
  return (
    <div>
      <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="fw-bold">Hotel Location Setup</h4>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="locatioName"
                  control={control}
                  label="Location Name"
                  placeholder="Write Location Name"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="description"
                  control={control}
                  label="Description"
                  placeholder="Write Hotel Location Description"
                  // options={salesChannelList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  name="latitude"
                  placeholder="Enter the Latitude"
                  control={control}
                  label="Latitude"
                  // options={countryList?.map((country) => ({
                  //   label: country?.name,
                  //   value: country?.id
                  // }))}
                />
              </div>

              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  name="longitude"
                  control={control}
                  placeholder="Enter the Longitude"
                  label="Longitude"
                  // options={inheritFromVisaNameList}
                  // handleChange={handleInheritFrom}
                  // handleSearch={(value, action) => setInheritFromText(value)}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="locationMapLink"
                  control={control}
                  label="Location Map Link"
                  placeholder="Put Location Map Link Here"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  placeholder="Select Local Currency"
                  name="localCurrency"
                  control={control}
                  label="Local Currency"
                  // options={visaModeList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  placeholder="Select Language"
                  name="language"
                  control={control}
                  label="Language"
                  // options={visaTypeList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  placeholder="Write Weather Information"
                  name="weather"
                  control={control}
                  label="Weather"
                  // options={entryTypeList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="countryName"
                  control={control}
                  label="Location Country"
                  placeholder="Select Location Country"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="cityName"
                  control={control}
                  label="City"
                  placeholder="Select Location Country"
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

            {/* <DevTool control={control} placement="bottom-left" /> */}
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2">
          <Button variant="secondary" type="submit" className="px-5">
            Save
          </Button>
          <Button variant="secondary" type="submit" className="px-5">
            Reset 
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LocationSetup;
