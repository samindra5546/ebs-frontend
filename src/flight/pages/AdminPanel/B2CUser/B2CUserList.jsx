import React, { useState } from 'react'
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import TableSearchBar from '../../../components/Common/TableComponents/TableSearchBar';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { useNavigate } from 'react-router-dom';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import { useQuery } from '@tanstack/react-query';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import B2CUserUpdateModal from '../../../components/B2CUser/B2CUserUpdateModal';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import ImageInputController from '../../../../common/components/FormComponents/ImageInputController';

export default function B2CUserList() {
  // #region defination 
  const [userId, setUserId] = useState();
  const [queryFilters, setQueryFilters] = useState('');
  const [show, setShow] = useState(false);
  const [openUserUpdateModal, setOpenUserUpdateModal] = useState(false);
  
  const { page, size, searchParam } = useUrlPagination();
  const navigate = useNavigate();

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
      field: 'firstName',
    },
    {
      field: 'lastName',
    },
    {
      field: 'email',
    },
    {
      field: 'phone',
      headerName: "Phone Number"
    },
    {
      field: 'dateOfBirth',
      renderCell: ({ value }) => dateFormatter(value, true),
    },
    {
      field: 'customerId',
    },
    {
      field: 'userCode',
    },
    {
      field: 'gender',
    },
    {
      field: 'nationality',
    },
    {
      field: 'passportNumber',
    },
    {
      field: 'passportExpiryDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'passportImageUrl',
      headerName: <>Passport Image</>,
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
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
              onClick={handleOpenUserUpdateModal}>
              <i className="fas fa-edit"></i>
            </button>
            
            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Change Password"
              onClick={() => navigate(`#`)}>
              <i className="fas fa-key"></i>
            </button>

            <button
              className="btn btn-info shadow btn-xs sharp"
              title="Switch">
              <i className="fas fa-toggle-on"></i>
            </button>
          </div>
        );
      }
    }
  ];
  
  // search column
  const searchFields = [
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

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const handleOpenUserUpdateModal = () => setOpenUserUpdateModal(true);
  const handleCloseUserUpdateModal = () => {
    setOpenUserUpdateModal(false)
    handleFormReset();
  };
 
  const setFormValues = (data) => {
    reset();
    // setSupplierId(data?.id);
    setValue('firstName', data.firstName);
    setValue('lastName', data.lastName);
    setValue('DateOfBirth', data.DateOfBirth);
    setValue('Gender', `${data.Gender}`);
    setValue('Nationality', data.Nationality);
    setValue('PassportNumber', data.PassportNumber);
    setValue('PassportExpiryDate', data.PassportExpiryDate);
    setValue('PassportImageUrl', data.PassportExpiryDate);
  };

  const handleFormReset = () => {
    reset();
    setUserId(null);
  };

  // #endregion

  
  // #region query
  const { data: { data: nationality = [] } = {} } = useQuery(
    [`/api/Country/DropdownForNationalities`],
  );
  
  const { data: { data: genderType = [] } = {} } = useQuery(
    [`/api/CommonDropdown/GetDropdownForGender`],
  );

  const {
    data: { data: b2cUsersList = {} } = {},
    isLoading: b2cUsersListLoading,
    refetch: b2cUsersListRefetch
  } = useQuery([
    `/api/B2CUser/B2CUserGetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
  ]);
  // #endregion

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
        max: new Date()
      },
      required: true
    }, 
    {
      name: 'Gender',
      controller: SelectInputController,
      inputProps: {
        options: genderType,
      },
      required: false,
    }, 
    {
      name: 'Nationality',
      controller: SelectInputController,
      inputProps: {
        options: nationality,
      },
    }, 
    {
      name: 'PassportNumber',
      inputProps: {
        type: 'number',
      },
      required: false
    }, 
    {
      name: 'PassportExpiryDate',
      controller: DatePickerController,
      required: false
    }, 
    {
      name: 'PassportImageUrl',
      controller: ImageInputController,
      required: false
    },
  ];

  const filterFromInputs = formInputs?.filter((item) => !item?.hideField);

  // user schema
  const userSchema = yup?.object({
    firstName: yup
      .string()
      .trim()
      .max(200, 'First name should be less than 200 characters'),
    lastName: yup
      .string()
      .trim()
      .max(200, 'Last name should be less than 200 characters'),
    dateOfBirth: yup
    .date()
    .required("Date of birth is required"),
    PassportNumber: yup
      .number()
      .transform((value, originalValue) => {
        return isNaN(value) ? undefined : Number(originalValue)
      })
      .positive()
      .notRequired(),
    PassportExpiryDate: yup
      .date()
      .notRequired(),
  });

  // #region mutation 
  // Module submit form
  const { handleSubmit, setValue, setFocus, reset, watch, control } = useForm({
    resolver: yupResolver(userSchema)
  });

  // mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        b2cUsersListRefetch();
      }
    });

  const onSubmit = (data) => {
    console.log('s: data, ', data);
    return;
    // if (userId) {
    //   // data.id = userId;
    //   // user(
    //   //   watch('supplierTypeId') === aggreator
    //   //     ? {
    //   //         ...data,
    //   //         supplierTypeId: parseInt(data.supplierTypeId)
    //   //       }
    //   //     : {
    //   //         ...data,
    //   //         supplierTypeId: parseInt(data.supplierTypeId),
    //   //         feesType: '',
    //   //         feesValue: 0
    //   //       }
    //   // );
    // }
  };
  // #endregion

  // #region presentation 
  return (
    <div>
      <PageTitle activeMenu="B2C User List" motherMenu="User Management" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">B2C User List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Enter Customer Name" />
              <button
                className={`action-btn-rounded ${
                  show ? 'bg-danger' : 'bg-primary'
                }`}
                onClick={toggleFilterMenu}>
                <i
                  className={`fa ${
                    show ? 'fa-times' : 'fa-filter'
                  } text-white fs-5 d-block`}
                />
              </button>
            </div>
          </div>

          <FilterFormBuilder
            show={show}
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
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
        dataLoading={b2cUsersListLoading}
        refetch={b2cUsersListRefetch}
        handleFormReset={handleFormReset}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        control={control}
        filterFromInputs={filterFromInputs}
      />
    </div>
  )
  // #endregion
}
