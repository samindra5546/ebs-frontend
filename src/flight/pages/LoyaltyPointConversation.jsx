import { useQuery } from '@tanstack/react-query';
import React from 'react';
import * as yup from 'yup';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import useFlightCreate from '../hooks/useFlightCreate';

const LoyaltyPointConversation = () => {
  const schema = yup
    .object()
    .shape({
      minimumRedeemPoint: validateNumber().required(
        'Minimum Redeem Point is required'
      )
    })
    .required();

  const { control, handleSubmit, setValue, setFocus } =
    useValidatedForm(schema);

  const formInputs = [
    {
      name: 'minimumRedeemPoint',
      required: true
    },
    {
      name: 'conversationRate',
      label: 'Conversation Rate (Point)',
      required: true
    },
    {
      name: 'converstationAmount',
      label: 'Conversation Amount (BDT)',
      required: true
    }
  ];

  const setFormValues = (data) => {
    setValue('minimumRedeemPoint', data?.minimumRedeemPoint);

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  const {
    data: { data: data = {} } = {},
    isLoading,
    refetch
  } = useQuery([`/api/ChargeManagement/GetCurrentItem`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      notifyError(error.response.data.message);
    }
  });

  const { mutate: addUpdateMutation, isLoading: addUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/Organization/Add',
      onSuccess: () => {
        refetch();
      }
    });

  const handleFormSubmit = (data) => {
    addUpdateMutation({ ...data, id: data?.id });
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Organization" motherMenu="Configuration" />

      {/* <FormPermissionWrapper
        addComponentCode={AdminComponentCode.Add}
        updateComponentCode={AdminComponentCode.Update}> */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Loyalty Point Conversation</h4>
        </div>
        <div className="card-body">
          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            id="organization-form">
            <SimpleFormBuilder
              isSingleColumn
              control={control}
              formInputs={formInputs}
            />
            <SimpleFormActions
              isSingleColumn
              onFormReset={setFormValues(data)}
              onUpdateReset={() => setFormValues(data)}
              isUpdating={addUpdateLoading}
              isLoading={isLoading}
            />
          </form>
        </div>
      </div>
      {/* </FormPermissionWrapper> */}
    </div>
  );
};

export default LoyaltyPointConversation;
