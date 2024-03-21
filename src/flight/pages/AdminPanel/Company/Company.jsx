import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import ImageInputController from '../../../../common/components/FormComponents/ImageInputController';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { validateEmail } from '../../../../utilities/validationUtils';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../components/Common/TableComponents/TableSearchBar';
import Loader from '../../../components/SharedLayouts/Loader';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { useConfigurationContext } from '../../../context/ConfigurationProvider';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightUpdate from '../../../hooks/useFlightUpdate';

const Company = () => {
  const [companyId, setCompanyId] = useState('');
  const inputFormRef = useRef(null);

  // getting company data
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const CompanyImageWidth = ImageConfiguration?.CompanyImageWidth;
  const CompanyImageWidthHeight = ImageConfiguration?.CompanyImageWidthHeight;

  const {
    isLoading: allCompaniesLoading,
    refetch,
    data: { data: allcompanies } = {}
  } = useQuery(
    [
      `/api/Company/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting organizations
  const { data: { data: organizations = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: () => {
        handleOnErrorValidationMessage;
      }
    }
  );

  // getting single company data
  const { data: { data: singleCompanyData } = {} } = useQuery(
    [`/api/Company/Get/${companyId}`],
    {
      enabled: !!companyId,
      cacheTime: 0,
      onSuccess: ({ data: response }) => {
        updateFormData(response);
      }
    }
  );

  //company create schema
  let organizationData = organizations?.map((item = {}) => `${item?.id}`);
  const company_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Company name is required')
        .max(200, 'Company name should be less than 200 characters'),
      email: validateEmail()
        .required('Email is required')
        .max(100, 'Email should be less than 100 characters'),
      phone: yup
        .string()
        .required('Phone number can not be empty')
        .max(20, 'Phone number should be less than 20 characters'),
      organizationId: yup
        .mixed()
        .oneOf(organizationData ?? [], 'Choose a organization')
        .required(),
      addressFirstLine: yup
        .string()
        .required('Address one is required')
        .max(200, 'Address one should be less than 200 characters'),
      addressSecondLine: yup
        .string()
        .required('Address two is required')
        .max(200, 'Address two should be less than 200 characters'),
      logo: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('logo is required');
        } else {
          return yup.string().required();
        }
      })
    })
    .required();

  // company create mutation
  const { mutate: companyAddMutate, isLoading: companyLoading } =
    useFlightCreate({
      endpoint: '/api/Company/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // company update mutation
  const { mutate: companyUpdateMutate, isLoading: compnayUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Company/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setCompanyId('');
      }
    });

  const formInputs = [
    {
      name: 'name',
      label: 'Company Name',
      required: true
    },
    {
      name: 'organizationId',
      label: 'Organization Name',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: organizations
      }
    },
    {
      name: 'phone',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'email'
    },
    {
      name: 'addressFirstLine',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'addressSecondLine',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'logo',
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${CompanyImageWidth}px X Height: ${CompanyImageWidthHeight}px)`,
        width: CompanyImageWidth,
        height: CompanyImageWidthHeight,
        aspectRatio: CompanyImageWidth / CompanyImageWidthHeight
      }
    }
  ];

  const handleFormReset = () => {
    setCompanyId(null);
    reset();
  };

  // company submit form
  const { control, handleSubmit, setValue, setFocus, reset, clearErrors } =
    useForm({
      mode: 'all',
      resolver: yupResolver(company_schema)
    });

  // on submit
  const onSubmit = (data) => {
    setValue('logo', typeof data.logo === 'object' ? data.logo : null);
    const mutateFunction = companyId ? companyUpdateMutate : companyAddMutate;
    mutateFunction(data);
  };
  // company update handler
  const updateFormData = (data) => {
    setCompanyId(data?.id);
    clearErrors();
    setValue('id', data.id);
    setValue('name', data.name);
    setValue('email', data.email);
    setValue('phone', data.phone);
    setValue('organizationId', `${data.organizationId}`);
    setValue('addressFirstLine', data.addressFirstLine);
    setValue('addressSecondLine', data.addressSecondLine);
    setValue('logo', data.logoUrl);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  // compnay Delete mutation
  const { mutate: companyDeleteMutate, isLoading: companyDeleteLoading } =
    useFlightDelete({
      endpoint: '/api/Company/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      },
      onError: handleOnErrorValidationMessage
    });

  // delete handler
  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCompanyId(id);
          companyDeleteMutate(id);
        }
      });
    }
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'organizationName'
    },
    {
      field: 'name',
      headerName: 'Company Name'
    },
    {
      field: 'phone'
    },
    {
      field: 'email'
    },
    {
      headerName: 'Logo',
      renderCell: ({ row }) => {
        return (
          <img
            src={row?.logoUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        );
      }
    },
    {
      field: 'addressFirstLine',
      headerName: 'Address 1'
    },
    {
      field: 'addressSecondLine',
      headerName: 'Address 2'
    },
    {
      field: 'Actions',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => {
                setCompanyId(row?.id);
              }}
              title="Edit"
              disabled={row?.id === companyId}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
            {companyDeleteLoading && companyId === row?.id ? (
              <Loader companyDeleteLoading />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}
                title="Delete">
                <i className="fa fa-trash"></i>
              </button>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Company"
        motherMenu="Configuration"
        pageContent="Company"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {companyId ? 'Update' : 'Create'} Company
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  id="company-form"
                  className="form-valide"
                  onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => updateFormData(singleCompanyData)}
                    isUpdating={!!companyId}
                    isLoading={companyLoading || compnayUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Companies List</h4>
              <TableSearchBar placeholderText={'Enter Compnay Name'} />
            </div>
            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allcompanies?.data}
                tableLoading={allCompaniesLoading}
              />

              <TablePagination
                totalPages={allcompanies?.totalPages}
                totalRecords={allcompanies?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Company;
