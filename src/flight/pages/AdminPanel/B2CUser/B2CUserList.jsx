import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import ImageInputController from '../../../../common/components/FormComponents/ImageInputController';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import B2CUserUpdateModal from '../../../components/B2CUser/B2CUserUpdateModal';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { notifyError } from '../../../components/SharedLayouts/Toaster';
import useFlightCreate from './../../../hooks/useFlightCreate';
import { downloadExcelCsvFile } from '../../../helpers/downloadExelCsvFile';

export default function B2CUserList() {
  // #region defination
  const [userId, setUserId] = useState();
  const [queryFilters, setQueryFilters] = useState('');
  const [openUserUpdateModal, setOpenUserUpdateModal] = useState(false);

  const { page, size } = useUrlPagination();

  // table column
  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'firstName'
    },
    {
      field: 'lastName'
    },
    {
      field: 'email'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'dateOfBirth',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'customerId'
    },
    {
      field: 'userCode'
    },
    {
      field: 'gender'
    },
    {
      field: 'nationality'
    },
    {
      field: 'passportNumber'
    },
    {
      field: 'passportExpiryDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'passportImageUrl',
      headerName: <>Passport Image</>,
      renderCell: ({ value, row }) => {
        return !!value && !!row?.passportImageFileName ? (
          <a
            href={`${value}/${row?.passportImageFileName}`}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            View image
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },

    {
      field: 'action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit User Info"
              onClick={() => {
                setUserId(row?.id);
                handleOpenUserUpdateModal();
              }}>
              <i className="fas fa-edit"></i>
            </button>

            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Reset Password"
              onClick={() =>
                passwordResetHandler({
                  email: row?.email || '',
                  userName: `${row?.firstName || ''} ${row?.lastName || ''}`
                })
              }>
              <i className="fas fa-key"></i>
            </button>

            <button
              className={`btn ${row?.isActive ? 'btn-info' : 'btn-danger'} shadow btn-xs sharp`}
              title="Switch"
              onClick={() =>
                statusMutationHandler({
                  userId: row?.id,
                  userName: `${row?.firstName || ''} ${row?.lastName || ''}`,
                  currentStatus: row?.isActive
                })
              }>
              {row?.isActive ? (
                <i className="fas fa-toggle-on"></i>
              ) : (
                <i className="fas fa-toggle-off"></i>
              )}
            </button>
          </div>
        );
      }
    }
  ];

  // search column
  const searchFields = [
    {
      name: 'name'
    },
    {
      name: 'userCode'
    },
    {
      name: 'phone',
      label: 'Phone Number',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'email'
    },
    {
      name: 'passportNumber'
    }
  ];

  const handleOpenUserUpdateModal = () => setOpenUserUpdateModal(true);
  const handleCloseUserUpdateModal = () => {
    setOpenUserUpdateModal(false);
    handleFormReset();
  };

  const setFormValues = (data) => {
    reset();
    setValue('firstName', data.firstName);
    setValue('lastName', data.lastName);
    setValue('dateOfBirth', data.dateOfBirth);
    setValue('gender', data?.gender);
    setValue('nationality', data?.nationality);
    setValue('passport', data.passportNumber || '');
    setValue('passportExpiryDate', data.passportExpiryDate);
    setValue('passportImageUrl', data.passportImageUrl);
    setValue('passportImageFileName', null);
  };

  const handleFormReset = () => reset();

  // #endregion

  // #region query
  const { data: { data: nationalityOptions = [] } = {} } = useQuery([
    `/api/Country/DropdownForNationality`
  ]);

  const { data: { data: genderType = [] } = {} } = useQuery([
    `/api/CommonDropdown/GetDropdownForGender`
  ]);

  const { refetch: userInfoRefetch, isLoading: userInfoLoading } = useQuery(
    [`/api/B2CUser/GetB2CUserInformationById?userId=${userId}`],

    {
      enabled: !!userId,
      cacheTime: 0,
      onError: (error) => {
        notifyError(
          `Can't Fetch User Information: ${error?.response?.data?.message}`
        );
      },
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  const {
    data: { data: b2cUsersList = {} } = {},
    isLoading: b2cUsersListLoading,
    refetch: b2cUsersListRefetch
  } = useQuery([
    `/api/B2CUser/B2CUserGetAll?PageNumber=${page}&PageSize=${size}&${queryFilters}`
  ]);
  // #endregion

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    downloadExcelCsvFile({
      payload: { ...resultObject, type: downloadType },
      apiEndoint: '/api/Report/GetB2CUserListReportNExport',
      fileName: 'B2CUserReport',
      type: downloadType
    });
  };

  // edit fields
  const formInputs = [
    {
      name: 'firstName',
      required: false
    },
    {
      name: 'lastName',
      required: false
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController,
      inputProps: {
        max: new Date(),
        dateOnly: true
      },
      required: true
    },
    {
      name: 'gender',
      controller: SelectInputController,
      inputProps: {
        options: genderType
      },
      required: false
    },
    {
      name: 'nationality',
      controller: SelectInputController,
      inputProps: {
        options: nationalityOptions
      },
      required: false
    },
    {
      name: 'passport',
      label: 'Passport Number',
      required: false
    },
    {
      name: 'passportExpiryDate',
      controller: DatePickerController,
      inputProps: {
        min: new Date(),
        dateOnly: true
      },
      required: false
    },
    {
      name: 'passportImageUrl',
      controller: ImageInputController,
      required: false,
      hideField: true
    },
    {
      name: 'passportImageFileName',
      controller: ImageInputController,
      required: false
    }
  ];

  const submitActionButtons = [
    {
      id: 1,
      title: ' Filter',
      name: 'view',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-primary px-3'
    },
    {
      id: 2,
      title: ' Excel',
      name: 'excel',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3'
    },
    {
      id: 3,
      title: ' CSV',
      name: 'csv',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3'
    }
  ];

  const filterFromInputs = formInputs?.filter((item) => !item?.hideField);

  // user schema
  const userSchema = yup?.object({
    firstName: yup
      .string()
      .trim()
      .min(1, "First name can't be empty")
      .max(200, 'First name should be less than 200 characters'),
    lastName: yup
      .string()
      .trim()
      .min(1, "Last name can't be empty")
      .max(200, 'Last name should be less than 200 characters'),
    dateOfBirth: yup.string().required('Date of birth is required'),
    passportExpiryDate: yup.string().nullable()
  });

  // #region mutation
  // Module submit form
  const { handleSubmit, setValue, reset, control } = useForm({
    resolver: yupResolver(userSchema)
  });

  // mutation
  const { mutate: resetPasswordMutation } = useFlightCreate({
    endpoint: '/api/B2CUser/ResetPassword',
    onSuccess: () => {}
  });

  const { mutate: userInfoUpdateMutation, isLoading: userInfoUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/B2CUser/UpdateB2CUserInfo',
      onSuccess: () => {
        reset();
        b2cUsersListRefetch();
        handleCloseUserUpdateModal();
        userInfoRefetch();
      },
      isMultiPart: true
    });

  const { mutate: userStatusMutation } = useFlightCreate({
    endpoint: `/api/B2CUser/UpdateB2CUserStatus?UserId=${userId}`,
    onSuccess: () => {
      b2cUsersListRefetch();
    }
  });

  const onSubmit = (data) => {
    data['UserId'] = userId;

    data.passportImageUrl =
      typeof data.passportImageFileName === 'object'
        ? data?.passportImageUrl
        : null;

    userInfoUpdateMutation(
      typeof data.passportImageFileName === 'object'
        ? toFormData(data, { separator: 'bracket' })
        : data
    );
  };

  async function passwordResetHandler({ email, userName }) {
    if (email) {
      const { isConfirmed } = await Swal.fire({
        title: `Reset Password ${!!userName && 'for ' + userName}?`,
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, reset it!'
      });

      if (isConfirmed) {
        resetPasswordMutation({ email });
      }
    }
  }

  async function statusMutationHandler({ userId, userName, currentStatus }) {
    setUserId(userId);

    if (userId) {
      const { isConfirmed } = await Swal.fire({
        title: `Set Status ${currentStatus ? 'In-Active' : 'Active'} ${!!userName && 'for ' + userName}?`,
        text: `Are you sure to change the status from ${currentStatus ? 'Active' : 'Inactive'} to ${currentStatus ? 'Inactive' : 'Active'} ?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, change it!'
      });

      if (isConfirmed) {
        userStatusMutation({ userId });
      }
    }
  }
  // #endregion

  // #region presentation
  return (
    <div>
      <PageTitle activeMenu="B2C User List" motherMenu="User Management" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">B2C User List</h4>
          </div>

          <FilterFormBuilder
            show
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
            submitActionButtons={submitActionButtons}
            reportDonwloadhandler={reportDonwloadhandler}
          />
        </div>

        <div className="card-body table-container">
          <CustomTable
            columns={tableColumns}
            data={b2cUsersList?.data}
            tableLoading={b2cUsersListLoading}
          />

          <TablePagination
            totalPages={b2cUsersList?.totalPages}
            totalRecords={b2cUsersList?.totalRecords}
          />
        </div>
      </div>

      <B2CUserUpdateModal
        show={openUserUpdateModal}
        handleClose={handleCloseUserUpdateModal}
        setFormValues={setFormValues}
        dataLoading={userInfoLoading}
        updateLoading={userInfoUpdateLoading}
        refetch={userInfoRefetch}
        handleFormReset={handleFormReset}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        control={control}
        filterFromInputs={filterFromInputs}
      />
    </div>
  );
  // #endregion
}
