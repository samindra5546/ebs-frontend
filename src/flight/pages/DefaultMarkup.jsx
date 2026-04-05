import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import {
  min1Max16TwoDigitAfterDecimalPointRegExp,
  twoDigitAfterDecimalPointRegExp
} from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const DefaultMarkup = () => {
  const [markUpId, setMarkUpId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //getting suppliers
  const { data: { data: suppliers = [] } = {} } = useQuery(
    [`/api/Supplier/DropdownForSuppliers`],
    {
      cacheTime: 0
    }
  );

  //getting all dfault mark up data
  const {
    data: { data: allMarkups = {} } = {},
    isLoading: allDefaultMarkUpLoading,
    refetch
  } = useQuery(
    [
      `/api/DefaultMarkup/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
      page,
      size
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      }
    }
  );
  //getting single dfault mark up data
  const { data: { data: singleMarkup = {} } = {} } = useQuery(
    [`/api/DefaultMarkup/Get/${markUpId}`],
    {
      enabled: !!markUpId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setMarkUpId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting Type data.........//data?.discountType
  const { data: { data: markupType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  let typeData = markupType?.map((item = {}) => item?.id);

  //deault markup create validation schema
  let suppliersData = suppliers?.map((item = {}) => item?.id);
  const markup_create_schema = yup
    .object()
    .shape({
      markupType: yup
        .mixed()
        .oneOf(typeData ?? [], 'Please select markup type')
        .required(),
      markupValue: yup
        .string()
        .trim()
        .test('isValue', 'Please type markup type', (value, context) => {
          return !!context.parent.markupType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
          (value, context) => {
            if (context.parent.markupType === 'P') {
              return !!(
                parseFloat(value) > 0 &&
                parseFloat(value) < 100 &&
                twoDigitAfterDecimalPointRegExp?.exec(value)
              );
            }
            return true;
          }
        )
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.markupType === 'F') {
              return !!min1Max16TwoDigitAfterDecimalPointRegExp?.exec(value);
            }
            return true;
          }
        ),
      supplierId: yup
        .number()
        .typeError('Please select supplier')
        .oneOf(suppliersData ?? [], 'Please select a supplier')
        .required()
    })
    .required();

  // markup create mutation
  const { mutate: defaultMarkUpAddMutate, isLoading: defaultMarkUpAddLoading } =
    useFlightCreate({
      endpoint: '/api/DefaultMarkUp/Add',
      onSuccess: () => {
        setMarkUpId('');
        reset();
        refetch();
      }
    });

  // mark up update mutation
  const {
    mutate: defaultMarkUpUpdateMutate,
    isLoading: defaultMarkUpUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/DefaultMarkup/Update',
    onSuccess: () => {
      refetch();
      reset();
      setMarkUpId('');
    }
  });

  const setFormValues = (data) => {
    reset();
    setValue('supplierId', data?.supplierId);
    setValue('markupType', `${data?.markupType}`);
    setValue('markupValue', `${data?.markupValue}`);

    setFocus('supplierId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  // submit mark up form
  const onSubmit = (data) => {
    if (markUpId) {
      defaultMarkUpUpdateMutate({
        id: markUpId,
        supplierId: data.supplierId,
        markupType: data.markupType,
        markupValue: data.markupValue
      });
    } else {
      defaultMarkUpAddMutate(data);
    }
  };

  // markup submit form
  const {
    control,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(markup_create_schema)
  });

  useEffect(() => {
    clearErrors('markupValue');
  }, [watch('markupType')]);

  // user Delete mutation
  const { mutate: markupDeleteMutate } = useFlightDelete({
    endpoint: '/api/DefaultMarkUp/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      reset();
      setMarkUpId('');
    }
  });

  const markUpDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setMarkUpId(id);
          markupDeleteMutate(id);
        }
      });
    }
  };

  const handleFormReset = () => {
    reset();
    setMarkUpId(null);
  };

  const formInputs = [
    {
      name: 'supplierId',
      label: 'Supplier Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: suppliers
      }
    },
    {
      name: 'markupType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: markupType
      }
    },
    {
      name: 'markupValue',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'supplierName'
    },
    {
      field: 'markupType',
      renderCell: ({ value }) => {
        return value === 'F' ? 'Flat' : 'Percentage';
      }
    },
    {
      field: 'markupValue'
    },
    {
      field: 'actions',
      headerClasses: 'text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => setMarkUpId(row?.id)}
              className="btn btn-success shadow btn-xs sharp me-1"
              disabled={markUpId === row?.id}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                markUpDeleteHandler(row?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Default Markup" motherMenu="Configuration" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!markUpId}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {markUpId ? 'Update' : 'Create'} Default Markup
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleMarkup)}
                      isUpdating={!!markUpId}
                      isLoading={
                        defaultMarkUpAddLoading || defaultMarkUpUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Default Markup List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <CustomTable
                  columns={tableColumns}
                  data={allMarkups?.data}
                  tableLoading={allDefaultMarkUpLoading}
                />

                <TablePagination
                  totalPages={allMarkups?.totalPages}
                  totalRecords={allMarkups?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default DefaultMarkup;
