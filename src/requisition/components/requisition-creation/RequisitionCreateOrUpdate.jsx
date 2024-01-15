import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import { Fragment } from 'react';

export default function RequisitionCreateOrUpdate({ formFields }) {
  // form hook
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: {
      requisitionDate: new Date()
    }
  });

  // submit form
  function onSubmit(data) {
    console.log('data: ', data);
  }

  // reset form
  function handleReset() {
    reset();
  }

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row p-0 m-0">
            {
              formFields?.map((field) => (
                <div
                  key={field?.name}
                  className='col-xs-12 col-lg-6'>
                  <CommonInputFields
                    control={control}
                    type={field?.type}
                    name={field?.name}
                    label={field?.label}
                    placeholder={field?.placeholder}
                    disabled={field?.disabled}
                    errors={errors}
                  />
                </div>
              ))
            }
          </div>
        </form>
      </div>
    </div>
  )
}