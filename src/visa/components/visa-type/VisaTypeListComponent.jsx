import { createColumnHelper } from '@tanstack/react-table';
import { Fragment, useRef, useState } from 'react';
import { useGetQuery, usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import { CustomConfirmationCheck } from '../../../shared/hook-form-components';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import useHookForm from '../../../shared/hooks/useHookForm';
import { visaTypeSchema } from './VisaTypeSchema';

export const VisaTypeListComponent = () => {
  const [visaTypeId, setVisaTypeId] = useState('');
  const inputFormRef = useRef(null);

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    clearErrors,
    formState: { errors }
  } = useHookForm({
    schema: visaTypeSchema,
    defaultValues: {
      name: '',
      description: '',
      isActive: true
    }
  });

  // visa type create mutation
  const { mutate: visaTypeCreateMutate, isLoading: visaTypeLoading } =
    usePostMutation(`/visaTypes`, {
      onSuccess: (response) => {
        customReset()
      }
    });

  // visa type update mutation
  const { mutate: visaTypeUpdateMutate, isLoading: visaTypeUpdateLoading } =
    usePutMutation(`/visaTypes`, {
      onSuccess: (response) => {
        customReset()
      }
    });

  const handleFormSubmit = (data) => {
    if (visaTypeId) {
      visaTypeUpdateMutate({
        id: visaTypeId,
        ...data
      });
    } else {
      visaTypeCreateMutate(data);
    }
  };

  const handleEditAction = (tableInstance) => {
    setFormValues(tableInstance?.row?.original)
    setVisaTypeId(tableInstance?.row?.original?.id)
    // Focusing the input field after a short delay to ensure rendering is done
    setTimeout(() => {
      if (inputFormRef.current) {
        const input = inputFormRef.current;
        input.focus();
        // Moving the caret to the end of the input value
        const length = input.value.length;
        input.setSelectionRange(length, length);
      }
    }, 100);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  }


  const setFormValues = (data) => {
    setValue('id', data?.id)
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('isActive', data?.isActive);
    // Clear error for 'name' field
    clearErrors('name');
  };

  // *************************Table Actions************************
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useGetQuery(
    ['visa_type_list'],
    `/visaTypes`
  );

  const visaTypeActionFn = (tableInstance) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => handleEditAction(tableInstance)}
          />
          <DeleteAction
            title="Visa Type"
            apiEndpoint={`/visaTypes`}
            id={tableInstance?.row?.original?.id}
            refetch={customReset}
          />
        </div>
      </>
    );
  };

  const visaTypeColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Type Name</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Type Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    }),

    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    }),
    columnHelper.accessor('id', {
      header: () => <span>Actions</span>,
      cell: visaTypeActionFn
    })
  ];


  const handleCustomSubmit = () => {
    refetch();
  }

  const handleResetAction = () => {
    reset();
    setVisaTypeId(null)
  }
  const customReset = () => {
    handleResetAction();
    refetch();
  }

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Visa Type Creation & List'}
        motherMenu="Visa Service Configuration"
        pageContent={'Visa Type Creation & List : Visa Service Configuration'}
      />

      <form className="form-valide card" onSubmit={handleSubmit(handleFormSubmit)}>
        <div >
          <AppCardHeader
            title={`Visa Type ${visaTypeId ? 'Update' : 'Creation'}`}
          />
          <div className="card-body">
            <div className="row">
              <div className="col-md-2">
                <label className="col-form-label" htmlFor="name">
                  Type Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
              </div>

              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Visa Type Name"
                  {...register('name')}
                  id="name"
                  ref={(e) => {
                    register('name').ref(e);
                    inputFormRef.current = e;
                  }}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.name?.message}</p>
                )}
              </div>
            </div>

            <div className="row mt-3 ">
              <div className="col-md-2">
                <label className="col-form-label" htmlFor="description">
                  Description
                  <span className="text-danger">&nbsp;</span>
                </label>
              </div>

              <div className="col-md-9">
                <textarea
                  type="text"
                  className="form-control"
                  placeholder="Visa Type Description"
                  {...register('description')}
                  id="description"
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.description?.message}
                  </p>
                )}
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-md-2">
                <label className="col-form-label" htmlFor="isActive">
                  Status
                </label>
              </div>
              <div className="col-md-10 ">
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
                  fieldName="visa type"
                />
              </div>
              {errors && (
                <p className="text-danger m-0">{errors.isActive?.message}</p>
              )}
            </div>
            <div className="row ">
              <div className="col-md-2"></div>
              <div className="col-md-10">
                <CustomSubmit
                  isUpdateMood={visaTypeId}
                  isLoading={visaTypeLoading || visaTypeUpdateLoading}
                  onSubmit={handleCustomSubmit}
                  onReset={handleResetAction}
                  isCancelButton={false}
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      <CustomTable
        isLoading={isLoading}
        columns={visaTypeColumns}
        data={data}
        title="Visa Type List"
      />
    </Fragment>
  );
};
