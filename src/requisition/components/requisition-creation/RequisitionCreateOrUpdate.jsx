import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';

export default function RequisitionCreateOrUpdate() {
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
      field1: ''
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
            <div className="col-xs-12 col-md-6 col-xl-4">
              {/* Request ID  */}
              <CommonInputFields
                control={control}
                type="text"
                label={'test'}
                name={'field1'}
                placeholder={""}
                errors={errors}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}