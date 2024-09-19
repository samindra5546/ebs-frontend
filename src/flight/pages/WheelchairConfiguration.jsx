import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const WheelchairConfiguration = () => {
  const [wheelchairConfigId, setWheelchairConfigId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //wheelchair create schema
  const wheelchair_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Name is required')
        .max(200, 'Name should not be more than 200 characters')
        .matches(
          /^[a-zA-Z\s.'-]+$/,
          'Only letters, spaces, and valid characters (apostrophes, hyphens, periods) are allowed'
        ),
      code: yup
        .string()
        .trim()
        .required('Code is required')
        .max(50, 'Code should not be more than 50 characters')
        .matches(
          /^[a-zA-Z0-9]+$/,
          'Code should not contain special characters'
        ),
      commonSupplierId: yup
        .number()
        .typeError('Please select a Common Supplier')
        .required('Please select a Common Supplier')
    })
    .required();

  // wheelchair submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(wheelchair_schema)
  });

  // wheelchair List Query
  const {
    data: { data: allWheelchairConfigs = {} } = {},
    isLoading: allWheelchairConfigsLoading,
    refetch
  } = useQuery(
    [
      `/api/WheelchairConfiguration/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  // get single wheelchair config
  const { refetch: singleRefetch } = useQuery(
    [
      `/api/WheelchairConfiguration/Get/${wheelchairConfigId}`,
      wheelchairConfigId
    ],
    {
      enabled: !!wheelchairConfigId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setWheelchairConfigId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // get all common supplier
  const { data: { data: commonSuppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliers'
  ]);

  // Post Mutation
  const {
    mutate: wheelchairConfigCreateMutation,
    isLoading: wheelchairConfigCreateLoading
  } = useFlightCreate({
    endpoint: '/api/WheelchairConfiguration/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const {
    mutate: wheelchairConfigUpdateMutation,
    isLoading: wheelchairConfigUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/WheelchairConfiguration/Update',
    onSuccess: () => {
      setWheelchairConfigId();
      refetch();
      reset();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/WheelchairConfiguration/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!wheelchairConfigId) {
      wheelchairConfigCreateMutation(data);
    } else {
      data.id = wheelchairConfigId;
      wheelchairConfigUpdateMutation(data);
    }
  };

  const setFormValue = (data) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const handleFormReset = () => {
    setWheelchairConfigId(null);
    reset();
  };
  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };
  const inputFields = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'commonSupplierId',
      label: 'Common Supplier',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: commonSuppliers
      }
    },
    {
      name: 'code',
      required: true
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Wheelchair Configuration Name'
    },
    {
      field: 'code',
      headerName: 'Wheelchair Configuration Code'
    },
    {
      field: 'commonSupplierName',
      headerName: 'Common Supplier'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={wheelchairConfigId === row?.id}
                onClick={() => setWheelchairConfigId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Wheelchair Configuration"
        motherMenu="Add Ons"
        pageContent="Wheelchair Configuration"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={wheelchairConfigId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {wheelchairConfigId ? 'Update' : 'Create'} Wheelchair
                  Configuration
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={
                        wheelchairConfigCreateLoading ||
                        wheelchairConfigUpdateLoading
                      }
                      onFormReset={() => {
                        reset();
                        setWheelchairConfigId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!wheelchairConfigId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Wheelchair Configuration List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={allWheelchairConfigs?.data}
                  tableLoading={allWheelchairConfigsLoading}
                />

                <TablePagination
                  totalPages={allWheelchairConfigs?.totalPages}
                  totalRecords={allWheelchairConfigs?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default WheelchairConfiguration;
