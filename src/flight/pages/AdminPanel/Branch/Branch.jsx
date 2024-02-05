import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { validateEmail } from '../../../../utilities/validationUtils';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightUpdate from '../../../hooks/useFlightUpdate';

const Branch = () => {
  const [branchId, setBranchId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [orgId, setOrgId] = useState('');

  //getting branch data
  const {
    isLoading: allBranchLoading,
    refetch,
    data: { data: allBranch } = {}
  } = useQuery(
    [
      `/api/Branch/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //get by id Data
  const { data: { data: singleBranch } = {} } = useQuery(
    [`/api/Branch/Get/${branchId}`],

    {
      enabled: !!branchId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  //getting Organization
  const { data: { data: organiazation = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error.response.data.message);
      }
    }
  );
  //getting currency
  const { data: { data: currency = [] } = {} } = useQuery([
    `/api/CommonDropdown/GetDropdownForCurrency`
  ]);
  //getting company
  const { data: { data: company = [] } = {} } = useQuery(
    [`/api/Company/DropdownForCompaniesByOrganizationId/${orgId}`, orgId],
    {
      enabled: !!orgId,
      onError: (error) => {
        toast.error(error.response.data.message);
      },
      onSuccess: () => {
        setTimeout(() => {
          if (singleBranch?.companyId) {
            setValue('companyId', `${singleBranch?.companyId}`);
          }
        }, 0);
      }
    }
  );

  //branch create validation schema
  let organizationData = organiazation?.map((item = {}) => `${item?.id}`);
  let companyData = company?.map((item = {}) => `${item?.id}`);
  let currencyData = currency?.map((item = {}) => `${item?.id}`);
  const branch_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Branch name is required')
        .max(200, 'Branch name can not be more than 200 characters'),
      shortName: yup
        .string()
        .trim()
        .max(200, 'Branch short name can not be more than 200 characters'),
      companyId: yup
        .mixed()
        .oneOf(companyData ?? [], 'Choose a company')
        .required(),
      organizationId: yup
        .mixed()
        .oneOf(organizationData ?? [], 'Choose a Organization')
        .required(),
      currencyInformationId: yup
        .mixed()
        .oneOf(currencyData ?? [], 'Choose a currency')
        .required(),
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email can not be more than 200 characters'),
      notificationEmail: validateEmail().max(
        200,
        'Email can not be more than 200 characters'
      ),
      branchCode: yup
        .string()
        .trim()
        .max(3, 'Branch code can not be more than 3 characters')
        .min(3, 'Branch code can not be less than 3 characters'),
      contactnumber: yup
        .string()
        .trim()
        .max(20, 'Contact number can not be more than 20 characters'),
      facebookUrl: yup
        .string()
        .trim()
        .max(200, 'Facebook url can not be more than 200 characters')
        .url('Enter currect url!'),
      instagramUrl: yup
        .string()
        .trim()
        .max(200, 'Instagram url can not be more than 200 characters')
        .url('Enter currect url!'),
      youTubeUrl: yup
        .string()
        .trim()
        .max(200, 'Youtube url can not be more than 200 characters')
        .url('Enter currect url!'),
      address: yup
        .string()
        .max(2000, 'Address can not be more than 2000 characters')
    })
    .required();

  // ADD mutation
  const { mutate: branchAddMutate, isLoading: branchLoading } = useFlightCreate(
    {
      endpoint: '/api/Branch/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    }
  );

  // PUT mutation
  const { mutate: branchUpdateMutate, isLoading: branchUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Branch/Update',

      onSuccess: () => {
        refetch();
        reset();
        setBranchId('');
      }
    });

  const handleFormReset = () => {
    setBranchId(null);
    reset();
  };

  // Module submit form
  const { handleSubmit, setValue, setFocus, reset, control, watch } = useForm({
    mode: 'all',
    resolver: yupResolver(branch_schema)
  });

  const onSubmit = (data) => {
    if (branchId) {
      branchUpdateMutate(data);
    } else {
      branchAddMutate(data);
    }
  };
  // form value set
  const setFormValues = (data) => {
    setOrgId(data?.organizationId);
    setValue('id', data?.id);
    setValue('name', data?.name);
    setValue('organizationId', `${data?.organizationId}`);
    setValue('companyId', `${data?.companyId}`);
    setValue('email', `${data?.email}`);
    setValue('contactnumber', `${data?.contactnumber}`);
    setValue('facebookUrl', `${data?.facebookUrl}`);
    setValue('instagramUrl', `${data?.instagramUrl}`);
    setValue('youTubeUrl', `${data?.youTubeUrl}`);
    setValue('branchCode', `${data?.branchCode}`);
    setValue('shortName', `${data?.shortName}`);
    setValue('currencyInformationId', `${data?.currencyInformationId}`);
    setValue('address', `${data?.address}`);
    setValue('notificationEmail', `${data?.notificationEmail}`);
    setValue('isActive', data?.isActive);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };
  // form input define
  const formInputs = [
    {
      name: 'name',
      label: 'Branch Name',
      required: true,
      inputProps: {
        placeholder: 'Enter Branch Name'
      }
    },
    {
      name: 'contactnumber',
      label: 'Contact Number',
      inputProps: {
        placeholder: 'Enter Contact Number'
      }
    },
    {
      name: 'organizationId',
      label: 'Organization Name',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: organiazation
      }
    },
    {
      name: 'facebookUrl',
      label: 'Facebook',
      type: 'url'
    },
    {
      name: 'companyId',
      label: 'Company Name',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: company
      }
    },
    {
      name: 'instagramUrl',
      label: 'Instagram'
    },
    {
      name: 'email',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'youTubeUrl',
      label: 'Youtube'
    },
    {
      name: 'branchCode',
      required: true
    },
    {
      name: 'notificationEmail'
    },
    {
      name: 'currencyInformationId',
      label: 'Currency',
      controller: SelectInputController,
      required: true,
      inputProps: {
        options: currency
      }
    },
    {
      name: 'shortName'
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active'
      }
    },
    {
      name: 'address',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  const { mutate: branchDeleteMutate, isLoading: branchDeleteLoading } =
    useFlightDelete({
      endpoint: `/api/Branch/Delete`,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      }
    });

  // delete handler
  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          branchDeleteMutate(id);
        }
      });
    }
  };
  // table columns define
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
      headerName: 'Branch Name'
    },
    {
      field: 'branchCode',
      headerName: 'Branch Code'
    },
    {
      field: 'shortName',
      headerName: 'Short Name'
    },
    {
      field: 'currency',
      headerName: 'Currency'
    },
    {
      field: 'companyName',
      headerName: 'Company Name'
    },
    {
      field: 'organizationName',
      headerName: 'Organization Name'
    },
    {
      field: 'email'
    },
    {
      field: 'notificationEmail',
      headerName: 'Notification Email'
    },
    {
      field: 'contactnumber',
      headerName: 'Contact Number'
    },
    {
      field: 'facebookUrl',
      headerName: 'Facebook',
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to facebook
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'instagramUrl',
      headerName: 'Instagram',
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to instagram
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'youTubeUrl',
      headerName: 'Youtube',
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to youTube
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'address',
      headerName: 'Address',
      renderCell: ({ value }) => {
        return value ? (
          <p className="m-0">{value.slice(0, 10) + '...'}</p>
        ) : (
          'N/A'
        );
      }
    },

    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ row }) => {
        return row.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        );
      }
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="Edit"
            disabled={branchId === row?.id || row?.branchCode === '000'}
            onClick={() => setBranchId(row?.id)}>
            <i className="fas fa-edit"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp me-1"
            title="Delete"
            disabled={branchDeleteLoading || row?.branchCode === '000'}
            onClick={() => deleteHandler(row?.id)}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      )
    }
  ];

  // get organiazation id for getting company
  const organiazationId = watch('organizationId');

  useEffect(() => {
    setOrgId(organiazationId);
  }, [organiazationId]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Branch"
        motherMenu="Configuration"
        pageContent="Branch"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {branchId ? 'Update' : 'Create'} Branch
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => setFormValues(singleBranch)}
                    isUpdating={branchId}
                    isLoading={branchLoading || branchUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Branches List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allBranch?.data}
                tableLoading={allBranchLoading}
              />

              <TablePagination
                totalPages={allBranch?.totalPages}
                totalRecords={allBranch?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Branch;
