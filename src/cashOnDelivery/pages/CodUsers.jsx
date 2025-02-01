import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import useFlightCreate from '../../flight/hooks/useFlightCreate';
import useFlightDelete from '../../flight/hooks/useFlightDelete';
import useFlightUpdate from '../../flight/hooks/useFlightUpdate';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateEmail } from '../../utilities/validationUtils';

const CodUsers = () => {
  const [codUserIdForUpdate, setCodUserIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Cash on Delivery User Forms
  const codUserSchema = yup.object().shape({
    userCode: yup
      .string()
      .required('User code is required')
      .max(20, 'User code should be less than 20 characters'),
    userName: yup
      .string()
      .required('User name is required')
      .max(200, 'User name should be less than 200 characters'),
    phone: yup.string().required('Phone number is required'),
    password: yup
      .string()
      .matches(
        /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@#$!%^&*\-_=+(){}[\]|:;'"<>,.?\\/]).{8,}$/,
        'Password must contain uppercase, lowercase, special charecter and must 8 charecter'
      )
      .required('Password is required'),
    email: validateEmail()
      .required('Email is required')
      .max(200, 'Email should be less than 200 characters'),
    currentBalance: yup
      .number()
      .typeError('Current balance must be a number')
      .required('Current balance is required')
      .min(0, 'Balance must be at least 0'),
    maximumBalanceLimit: yup
      .number()
      .typeError('Maximum balance limit must be a number')
      .required('Maximum balance limit is required')
      .min(0, 'Limit must be at least 0'),
    deviceID: yup.string().required('Device ID is required'),
    macAddress: yup.string().required('MAC address is required'),
    imeiNumber: yup.string().required('IMEI number is required'),
    isActive: yup.boolean().required('isActive status is required')
  });
  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(codUserSchema);

  const formInputs = [
    {
      name: 'userCode',
      required: true,
      hideField: !!codUserIdForUpdate
    },
    {
      name: 'userName',
      required: true
    },
    {
      name: 'email',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'password',
      required: true
    },
    {
      name: 'phone',
      required: true
    },
    {
      name: 'currentBalance',
      inputProps: {
        type: 'number'
      },
      required: true
    },
    {
      name: 'maximumBalanceLimit',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'macAddress',
      required: true
    },
    {
      name: 'deviceID',
      required: true
    },
    {
      name: 'imeiNumber',
      required: true
    },
    {
      name: 'isActive',
      controller: SwitchInputController
    }
  ];
  const filterFormInput = formInputs.filter((inp) => !inp.hideField);

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Cash on Delivery User Queries
  const {
    data: { data: allCodUser = {} } = {},
    isLoading: allCodUserLoading,
    refetch: allCodUserRefetch
  } = useQuery(
    [
      `/api/CashOnDeliveryUser/GetAll?PageNumber=${page}&PageSize=${size}&UserName=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: codUserForUpdate = {} } = {} } = useQuery(
    [`/api/CashOnDeliveryUser/Get/${codUserIdForUpdate}`],
    {
      enabled: !!codUserIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setCodUserIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'userCode'
    },
    {
      field: 'userName'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'password'
    },
    {
      field: 'currentBalance',
      headerName: 'Balance'
    },
    {
      field: 'maximumBalanceLimit',
      headerName: 'Limit'
    },
    {
      field: 'deviceID'
    },
    {
      field: 'macAddress'
    },
    {
      field: 'imeiNumber'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                onClick={() => setCodUserIdForUpdate(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
              <button
                onClick={() => handleCodUserDelete(row?.id)}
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
  //#endregion

  //#region Cash on Delivery User Mutations
  const { mutate: codUserCreateMutation, isLoading: codUserCreateLoading } =
    useFlightCreate({
      endpoint: '/api/CashOnDeliveryUser/Add',
      onSuccess: () => {
        allCodUserRefetch();
        reset();
      }
    });

  const { mutate: codUserUpdateMutation, isLoading: codUserUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/CashOnDeliveryUser/Update',
      onSuccess: () => {
        reset();
        setCodUserIdForUpdate(null);
        allCodUserRefetch();
      }
    });

  const { mutate: codUserDeleteMutation } = useFlightDelete({
    endpoint: '/api/CashOnDeliveryUser/Delete',
    onSuccess: () => {
      allCodUserRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (codUserIdForUpdate) {
      data['id'] = codUserIdForUpdate;
      codUserUpdateMutation(data);
    } else {
      codUserCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setCodUserIdForUpdate(null);
    reset();
  };

  const handleCodUserDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    codUserDeleteMutation(id);
    setCodUserIdForUpdate(null);
    reset();
  };

  //#endregion

  return (
    <div>
      <PageTitle
        activeMenu="Cash on Delivery User"
        motherMenu="Cash on Delivery"
      />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!codUserForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {!codUserForUpdate?.id ? 'Create' : 'Update'} Cash on Delivery
              User
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <SimpleFormBuilder
                control={control}
                formInputs={filterFormInput}
              />

              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(codUserForUpdate)}
                isUpdating={!!codUserForUpdate?.id}
                isLoading={codUserCreateLoading || codUserUpdateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Cash on Delivery User List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="User Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allCodUser?.data}
              tableLoading={allCodUserLoading}
            />

            <TablePagination
              totalPages={allCodUser?.totalPages}
              totalRecords={allCodUser?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default CodUsers;
