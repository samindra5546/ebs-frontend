import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import { notifyError } from '../../SharedLayouts/Toaster';

const Supplier = () => {
  const [supplierId, setSupplierId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //.........getting Type data.........//
  const { data: { data: feesType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  let feesTypeData = feesType?.map((item = {}) => `${item?.id}`);

  //getting all data
  const {
    isLoading: allSupplierLoading,
    data: { data: allSupplier = {} } = {},
    refetch: allSupplierRefetch
  } = useQuery(
    [
      `/api/Supplier/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting Single Data
  const { data: { data: singleSupplierType = {} } = {} } = useQuery(
    [`/api/Supplier/Get/${supplierId}`],

    {
      enabled: !!supplierId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  //getting supplier type
  const { data: { data: supplierType = [] } = {} } = useQuery(
    [`/api/SupplierType/DropdownForSupplierTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      }
    }
  );

  const aggreator = supplierType
    ?.find((supplier) => supplier?.name?.toLowerCase() === 'aggregator')
    ?.id?.toString();

  //getting currency
  const { data: { data: currency = [] } = {} } = useQuery(
    [`/api/Currency/DropdownForCurrencies`],

    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error.response.data.message);
      }
    }
  );

  //supplier create validation schema
  let supplierTypeData = supplierType?.map((item = {}) => `${item?.id}`);
  let currencyData = currency?.map((item = {}) => `${item?.id}`);

  // ADD mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useFlightCreate({
      endpoint: '/api/Supplier/Add',
      onSuccess: () => {
        reset();
        allSupplierRefetch();
      }
    });

  // PUT mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        allSupplierRefetch();
        reset();
        setSupplierId('');
      }
    });

  const supplierSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Supplier name is required')
        .max(200, 'Supplier name should be less than 200 characters'),
      description: yup
        .string()
        .trim()
        .required('Description is required')
        .max(500, 'Description should be less than 500 characters'),
      supplierCode: yup
        .string()
        .trim()
        .required('Supplier code is required')
        .max(50, 'Supplier code should be less than 50 characters'),
      supplierShortCode: yup
        .string()
        .trim()
        .required('Supplier short code is required')
        .max(50, 'Supplier short code should be less than 50 characters'),
      supplierColorCode: yup
        .string()
        .trim()
        .required('Supplier Color is required')
        .max(50, 'Supplier Color should be less than 50 characters'),
      supplierTypeId: yup
        .mixed()
        .oneOf(supplierTypeData ?? [], 'Choose a supplier type')
        .required(),
      currencyId: yup
        .mixed()
        .oneOf(currencyData ?? [], 'Choose a currency')
        .required(),
      feesType: yup
        .mixed()
        .when('supplierTypeId', (supplierTypeId, schema) =>
          supplierTypeId[0] === aggreator
            ? schema
                .required('Fees Type is required')
                .oneOf(feesTypeData ?? [], 'Choose a type')
            : schema.notRequired()
        ),
      feesValue: yup
        .string()
        .when('supplierTypeId', (supplierTypeId, schema) =>
          supplierTypeId[0] === aggreator
            ? schema
                .required('Fees Value is required')
                .matches(
                  /^(?=.*\d)\d{0,16}(\.\d{1,2})?$/,
                  'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
                )
            : schema.notRequired()
        )
    })
    .required();

  // Module submit form
  const {
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
    reset,
    watch,
    control
  } = useForm({
    mode: 'all',
    resolver: yupResolver(supplierSchema)
  });

  // Delete mutation
  const { mutate: supplierDeleteMutate } = useFlightDelete({
    endpoint: '/api/Supplier/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      allSupplierRefetch();
      reset();
    }
  });

  const supplierDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierId(id);
          supplierDeleteMutate(id);
        }
      });
    }
  };

  const isAggreator = watch('supplierTypeId') === aggreator;

  const onSubmit = (data) => {
    if (supplierId) {
      data.id = supplierId;
      supplierUpdateMutate(
        watch('supplierTypeId') === aggreator
          ? {
              ...data,
              supplierTypeId: parseInt(data.supplierTypeId),
              currencyId: parseInt(data.currencyId)
            }
          : {
              ...data,
              supplierTypeId: parseInt(data.supplierTypeId),
              currencyId: parseInt(data.currencyId),
              feesType: '',
              feesValue: 0
            }
      );
    } else {
      supplierCreateMutate(
        watch('supplierTypeId') === aggreator
          ? data
          : {
              ...data,
              feesType: '',
              feesValue: 0
            }
      );
    }
  };
  // supplier update handler
  const setFormValues = (data) => {
    clearErrors();
    setSupplierId(data?.id);
    setValue('name', data.name);
    setValue('description', data.description);
    setValue('isActive', data.isActive);
    setValue('feesType', `${data.feesType}`);
    setValue('feesValue', data.feesValue);
    setValue('supplierTypeId', `${data.supplierTypeId}`);
    setValue('currencyId', `${data.currencyId}`);
    setValue('supplierCode', `${data.supplierCode}`);
    setValue('supplierShortCode', `${data.supplierShortCode}`);
    setValue('supplierColorCode', `${data.supplierColorCode}`);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Supplier Name',
      required: true
    },
    {
      name: 'supplierCode',
      required: true
    },
    {
      name: 'supplierTypeId',
      label: 'Supplier Type',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: supplierType
      }
    },
    {
      name: 'supplierShortCode',
      required: true
    },
    {
      name: 'feesType',
      required: true,
      hideField: !isAggreator,
      controller: SelectInputController,
      inputProps: {
        options: feesType
      }
    },
    {
      name: 'currencyId',
      label: 'Currency',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: currency
      }
    },
    {
      name: 'feesValue',
      required: true,
      hideField: !isAggreator,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'supplierColorCode',
      required: true,
      inputProps: {
        type: 'color'
      }
    },
    {
      name: 'description',
      label: 'Supplier Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'isActive',
      controller: SwitchInputController
    }
  ];

  const filterFromInputs = formInputs?.filter((item) => !item?.hideField);

  const handleFormReset = () => {
    reset();
    setSupplierId(null);
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'name',
      headerName: 'Supplier Name'
    },
    {
      field: 'supplierTypeName',
      headerName: 'Supplier Type'
    },
    {
      field: 'currencyName',
      headerName: 'Currency'
    },
    {
      field: 'description'
    },
    {
      field: 'supplierCode'
    },
    {
      field: 'supplierShortCode'
    },
    {
      field: 'supplierColorCode',
      headerName: 'Color',
      renderCell: ({ value }) => (
        <input type="color" className="" disabled value={value ?? 'N/A'} />
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      filed: 'Action',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => setSupplierId(row?.id)}
            disabled={supplierId === row?.id}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-edit"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp"
            onClick={() => {
              supplierDeleteHandler(row?.id);
            }}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Supplier" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierId ? 'Update' : 'Create'} Supplier
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={filterFromInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => setFormValues(singleSupplierType)}
                    isUpdating={!!supplierId}
                    isLoading={supplierCreateLoading || supplierUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Supplier List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allSupplier?.data}
                tableLoading={allSupplierLoading}
              />

              <TablePagination
                totalPages={allSupplier?.totalPages}
                totalRecords={allSupplier?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Supplier;
