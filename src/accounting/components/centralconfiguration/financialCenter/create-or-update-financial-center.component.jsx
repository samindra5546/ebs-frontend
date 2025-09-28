import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
// Internal Import
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields, {
  CustomCheckbox
} from '../../common/CommonInputFields';
import FinancialCenterValidationSchema from '../validation/FinancialCenterValidationSchema';

export const CreateorUpdateFinancialCenter = ({
  closebtn,
  edititem,
  title,
  refetch
}) => {
  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(FinancialCenterValidationSchema),
    defaultValues: {
      financialCenterCode: '',
      financialCenterName: '',
      description: '',
      isActive: true
    },
    values: {
      financialCenterCode: edititem?.financialCenterCode || '',
      financialCenterName: edititem?.financialCenterName || '',
      description: edititem?.description || '',
      isActive: edititem?.isActive ?? false
    }
  });

  const handleReset = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    closebtn();
    refetch();
    handleReset();
  };

  // Add API
  const financialCenterApiEndpoint = API.AddFinancialCenter;
  const { mutate, isLoading } = usePost(financialCenterApiEndpoint, onSuccess);

  // Update API
  const FinancialCenterUpdateEndpoint = API.getUpdateFinancialCenter;
  const { mutate: FinancialCenterUpdate, isLoading: Isloading } = usePut(
    FinancialCenterUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = edititem?.id;
      FinancialCenterUpdate(data);
    }
  };

  return (
    <div className="container-fluid">
      <div className="card-body">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {fields.map((item) => (
              <div
                className={`col-12 mb-3 ${
                  item.name === 'isActive' ? 'd-flex align-items-end' : ''
                }`}
                key={item.name}
              >
                {item?.name === 'isActive' && (
                  <CustomCheckbox
                    label={item?.label}
                    name={item?.name}
                    control={control}
                  />
                )}
                {item?.name !== 'isActive' && (
                  <CommonInputFields
                    label={item?.label}
                    name={item?.name}
                    placeholder={item?.placeholder}
                    required={item?.isRequired}
                    type={item?.type}
                    control={control}
                    errors={errors}
                  />
                )}
              </div>
            ))}

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={!isDirty || isLoading || Isloading}
              >
                {FORM_TEXTS.CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={!isDirty || isLoading || Isloading}
              >
                {(isLoading || Isloading)
                  ? 'Processing...'
                  : title === CRUD_ACTION_TYPE.UPDATE
                  ? FORM_TEXTS.UPDATE
                  : FORM_TEXTS.SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const fields = [
  {
    label: 'Financial Center Code',
    name: 'financialCenterCode',
    type: 'text',
    placeholder: 'Enter Financial Center Code',
    isRequired: true
  },
  {
    label: 'Financial Center Name',
    name: 'financialCenterName',
    type: 'text',
    placeholder: 'Enter Financial Center Name',
    isRequired: true
  },
  {
    label: 'Description',
    name: 'description',
    type: 'text',
    placeholder: 'Enter Description',
    isRequired: false
  },
  {
    label: 'Active',
    name: 'isActive'
  }
];