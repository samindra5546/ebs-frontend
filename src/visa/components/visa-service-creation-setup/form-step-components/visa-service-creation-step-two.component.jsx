import React, { useEffect, useState } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  usePostMutation,
  usePutMutation
} from '../../../../shared/api/Mutations';
import { AppCardHeader } from '../../../../shared/components/card/CardHeader';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { stepTwoSchema } from './step-two-form-options';
import CustomSubmit from '../../../../shared/hook-form-components/CustomSubmitComponent';
import { CustomEditor } from '../../../../shared/hook-form-components';

const getTabClass = (error, isActive) =>
  error && !isActive ? 'text-danger' : '';

export const VisaServiceCreationStepTwo = ({
  formData,
  state,
  prevStep = () => {}
}) => {
  const [updatedServiceId, setUpdatedServiceId] = useState(null);
  const [activeTab, setActiveTab] = useState('application_guideline');
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors }
  } = useHookForm({
    defaultValues: formData,
    schema: stepTwoSchema
  });

  //save visa service mutate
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
      prevStep();
    }
  });

  // update visa service mutate
  const {
    mutate: coutryWiseVisaUpdateMutate,
    isLoading: countryWiseVisaUpdateLoading
  } = usePutMutation(`/countryWiseVisaService/${updatedServiceId}`, {
    onSuccess: () => {
      prevStep();
    }
  });

  const onSubmit = (data) => {
    const dataObj = { ...formData, ...data };

    const { inheritFrom, ...newObj } = dataObj;

    if (!state) {
      coutryWiseVisaPostMutate(newObj);
    } else {
      coutryWiseVisaUpdateMutate(newObj);
    }
  };

  useEffect(() => {
    setUpdatedServiceId(state?.inheritFromId);
  }, []);

  return (
    <div className="card">
      <AppCardHeader title="Visa Guidelines" />

      <form onSubmit={handleSubmit((data) => onSubmit(data))}>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="form-group mb-5 row">
                {/* note: the inline style will be updated later */}
                <div className="card-body" style={{ minHeight: '600px' }}>
                  <Tabs
                    onSelect={(k) => setActiveTab(k)}
                    defaultActiveKey="application_guideline"
                    className="custom-tab border-0">
                    <Tab
                      title={
                        <>
                          <span
                            className={getTabClass(
                              errors.applicationGuideline,
                              activeTab === 'application_guideline'
                            )}>
                            Application Guidelines
                          </span>
                          <span className="text-danger"> * </span>
                        </>
                      }
                      eventKey="application_guideline">
                      <CustomEditor
                        value={formData?.applicationGuideline ?? ''}
                        control={control}
                        name="applicationGuideline"
                      />
                    </Tab>

                    <Tab
                      title={
                        <>
                          <span
                            className={getTabClass(
                              errors.whoCanApply,
                              activeTab === 'who_can_apply'
                            )}>
                            Who Can Apply
                          </span>
                          <span className="text-danger"> * </span>
                        </>
                      }
                      eventKey="who_can_apply">
                      <CustomEditor
                        value={formData?.whoCanApply ?? ''}
                        control={control}
                        name="whoCanApply"
                      />
                    </Tab>

                    <Tab
                      title={
                        <>
                          <span
                            className={getTabClass(
                              errors.requiredDocuments,
                              activeTab === 'required_document'
                            )}>
                            List of Required Document
                          </span>
                          <span className="text-danger"> * </span>
                        </>
                      }
                      eventKey="required_document">
                      <CustomEditor
                        value={formData?.requiredDocuments ?? ''}
                        control={control}
                        name="requiredDocuments"
                      />
                    </Tab>

                    <Tab
                      title="Additional Information"
                      eventKey="additional_information">
                      <CustomEditor
                        value={formData?.additionalInformation ?? ''}
                        control={control}
                        name="additionalInformation"
                      />
                    </Tab>

                    <Tab title="Policy" eventKey="policy">
                      <CustomEditor
                        value={formData?.inclusion ?? ''}
                        control={control}
                        name="policy"
                      />
                    </Tab>
                  </Tabs>
                </div>
              </div>
              <div>
                <div className="d-flex justify-content-end gap-2 mx-4">
                  <Button
                    style={{
                      background: 'white',
                      color: 'black'
                    }}
                    variant="secondary"
                    type="button"
                    className="px-5"
                    onClick={prevStep}>
                    Previous
                  </Button>

                  <CustomSubmit
                    isUpdateMood={state}
                    isLoading={
                      countryWiseVisaUpdateLoading || countryWiseVisaPostLoading
                    }
                    isSubmitOnly
                    submitClassName="px-5"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

