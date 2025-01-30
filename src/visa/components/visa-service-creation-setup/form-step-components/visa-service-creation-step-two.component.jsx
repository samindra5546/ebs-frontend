import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { AppCardHeader } from '../../../../shared/components/card/CardHeader';
import { CustomEditor } from '../../../../shared/hook-form-components';

const getTabClass = (error, isActive) =>
  error && !isActive ? 'text-danger' : '';

export const VisaServiceCreationStepTwo = ({
  formData,
  state,
  control,
  errors
}) => {
  const [activeTab, setActiveTab] = useState('application_guideline');

  return (
    <div className="card">
      <AppCardHeader title="Visa Guidelines" />
      <div className="card-body">
        <div className="form-validation">
          <div className="row">
            <div className="form-group mb-5 row">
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
          </div>
        </div>
      </div>
    </div>
  );
};

