import React, { Fragment, useState, useEffect } from 'react';
// Remove unused Button import
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { VisaServiceCreationStepOne } from './form-step-components/visa-service-creation-step-one.component';
import { VisaServiceCreationStepTwo } from './form-step-components/visa-service-creation-step-two.component';
import { CustomAmountInput } from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import { schema as stepOneSchema } from './form-step-components/step-one-form-options';
import { stepTwoSchema } from './form-step-components/step-two-form-options';
import * as yup from 'yup';

const VisaServiceCreationSetup = () => {
  const { state } = useLocation();
  const visaService = state?.visaService;
  const navigate = useNavigate();
  const [updatedServiceId, setUpdatedServiceId] = useState(null);

  const [formData, setFormData] = useState({
    visaServiceName: '',
    validity: '',
    maxStay: '',
    disclaimer: '',
    processingTime: '',
    salesChannel: 6,
    visaFeePerPerson: 0,
    serviceChargePerPerson: 0,
    totalChargePerPersonInWeb: 0,
    visaModeId: '',
    visaTypeId: '',
    visaEntryTypeId: '',
    visaCountryId: '',
    isActive: true,
    applicationGuideline: '',
    whoCanApply: '',
    requiredDocuments: '',
    additionalInformation: '',
    policy: ''
  });

  // Merge validation schemas
  const combinedSchema = yup.object().shape({
    ...stepOneSchema.fields,
    ...stepTwoSchema.fields,
    visaFeePerPerson: yup
      .number()
      .typeError('Visa Fee is required')
      .required('Visa Fee is required')
      .min(0, 'Must be greater than or equal to 0')
      .integer('Visa Fee must be whole number'),
    serviceChargePerPerson: yup
      .number()
      .typeError('Service Charge is required')
      .required('Service Charge is required')
      .min(0, 'Must be greater than or equal to 0')
      .integer('Service Charge must be a whole number')
  });

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    clearErrors,
    formState: { errors }
  } = useHookForm({
    defaultValues: formData,
    schema: combinedSchema
  });

  // Add mutation hooks
  const {
    mutate: coutryWiseVisaPostMutate,
    isLoading: countryWiseVisaPostLoading
  } = usePostMutation(`/countryWiseVisaService`, {
    onSuccess: (response) => {
      navigate('/visa-service-list/create', {
        state: {
          inheritFromId: response?.data?.data
        }
      });
    }
  });

  const {
    mutate: coutryWiseVisaUpdateMutate,
    isLoading: countryWiseVisaUpdateLoading
  } = usePutMutation(`/countryWiseVisaService/${updatedServiceId}`, {
    onSuccess: () => {}
  });

  const onSubmit = (data) => {
    const { inheritFrom, ...submitData } = data;

    // Ensure visaCountryId is properly formatted
    const formattedData = {
      ...submitData,
      visaCountryId: submitData.visaCountryId?.id || submitData.visaCountryId
    };

    if (!state) {
      coutryWiseVisaPostMutate(formattedData);
    } else {
      coutryWiseVisaUpdateMutate(formattedData);
    }
  };

  useEffect(() => {
    setUpdatedServiceId(state?.inheritFromId);
  }, [state?.inheritFromId]);

  // Update fee calculation effect
  useEffect(() => {
    const visaFeePerPerson = parseFloat(watch('visaFeePerPerson')) || 0;
    const serviceChargePerPerson =
      parseFloat(watch('serviceChargePerPerson')) || 0;
    const total = visaFeePerPerson + serviceChargePerPerson;

    setValue('totalChargePerPersonInWeb', total);
  }, [watch('visaFeePerPerson'), watch('serviceChargePerPerson')]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !visaService?.id
            ? 'Visa Service List / Country Wise Visa Service Creation'
            : 'Visa Service List / Country Wise Visa Service Update'
        }
        motherMenu="Visa Service"
      />
      <div className="mb-4">
        <CreateOrBackToList path="/visa-service-list" type={'list'} />
      </div>

      <div className="jodit-react-container">
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Visa Service Setup Section */}
          <VisaServiceCreationStepOne
            state={state}
            formData={formData}
            setFormData={setFormData}
            control={control}
            setValue={setValue}
            clearErrors={clearErrors}
            errors={errors}
          />

          {/* Visa Guidelines Section */}
          <VisaServiceCreationStepTwo
            state={state}
            formData={formData}
            control={control}
            errors={errors}
          />

          {/* Pricing Details section */}
          <div className="card">
            <AppCardHeader title="Pricing Details" />
            <div className="card-body">
              <div
                className="d-flex flex-column justify-content-end align-items-end gap-2 w-lg-50"
                style={{ marginLeft: 'auto' }}>
                <CustomAmountInput
                  control={control}
                  label="Visa Fee (Per Person)"
                  name="visaFeePerPerson"
                  onChange={(event, handler) => {
                    handler(event);
                  }}
                  isRequired
                />
                <CustomAmountInput
                  control={control}
                  label="Service Charge (Per Person)"
                  name="serviceChargePerPerson"
                  onChange={(event, handler) => {
                    handler(event);
                  }}
                  isRequired
                />
                <CustomAmountInput
                  control={control}
                  label="Per Person price in Web :"
                  name="totalChargePerPersonInWeb"
                  defaultValue={0}
                  conditions={{
                    disabled: true,
                    readOnly: true,
                    formattedValueOptions: {
                      method: 'NA'
                    }
                  }}
                  isFormattedValue
                  isRequired
                />
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end mt-4">
            <CustomSubmit
              isUpdateMood={state}
              isLoading={
                countryWiseVisaUpdateLoading || countryWiseVisaPostLoading
              }
              isSubmitOnly
              submitClassName="px-5"
            />
          </div>
        </form>
      </div>
    </Fragment>
  );
};

export default VisaServiceCreationSetup;

