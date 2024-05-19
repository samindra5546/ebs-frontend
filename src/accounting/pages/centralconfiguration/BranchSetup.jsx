import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { RiCheckboxCircleFill, RiCloseCircleFill } from 'react-icons/ri';

import * as yup from 'yup';

import { toast } from 'react-toastify';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { FORM_TEXTS } from '../../utils/formText';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import useExcelDownload from '../../hooks/use-download-excel';
import CommonFilterFields from '../../components/common/CommonFilterFields';

const { BRANCH_TXT, BRANCH_LIST_TXT, CONFIG_TITLE_TXT } =
  BREADCRUMB_TEXT.config;

const BranchSetup = () => {
  const [branchId, setBranchId] = useState('');
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [branchName, setBranchName] = useState('');
  const [singleBranch, setSingleBranch] = useState({});
  const [orgId, setOrgId] = useState('');
  const [allBranch, setAllBranch] = useState([]);
  const [searchlayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [addBtn, setAddBtn] = useState(false);

  const [currency, setCurrency] = useState('');

  const { UPDATE, UPDATING, SAVE, SAVING, CLEAR } = FORM_TEXTS;
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const headings = [
    { label: 'Branch Code', className: 'w-25', key: 'branchCode' },
    { label: ' Branch Name', className: 'w-25', key: 'name' },
    { label: ' Currency', className: 'w-25', key: 'currency' },
    { label: ' Address', className: 'w-25', key: 'address' },
    { label: ' Email', className: 'w-25', key: 'email' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];
  const searchFields = [
    {
      label: 'Branch code',
      name: 'branchCode',
      type: 'text',
      placeholder: 'Enter Branch code'
    },
    {
      label: 'Branch Name',
      name: 'branchName',
      type: 'text',
      placeholder: 'Enter branch name'
    },
    {
      label: 'Currency',
      name: 'currency',
      type: 'text',
      placeholder: 'Enter currency '
    },
    {
      label: 'Address',
      name: 'address',
      type: 'text',
      placeholder: 'Enter address'
    },
    {
      label: 'Email',
      name: 'email',
      type: 'text',
      placeholder: 'Enter email'
    },
    {
      label: 'Status',
      name: 'Status',
      type: 'dropdown',
      placeholder: 'All',
      required: true,
      options: [
        {
          label: 'Active',
          value: true
        },
        {
          label: 'Inactive',
          value: false
        }
      ],
      dataLabel: 'label',
      dataValue: 'value'
    }
  ];
  // branch update handler
  const branchUpdateHandler = (data) => {
    reset();
    setBranchId(data?.id);
    setSingleBranch(data);
    setFormValues(data);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    // reset();
    refetch();
  };

  const handleExport = () => {
    const fileName = 'CurrencyRateData';
    downloadExcel(currencyexport, searchValues, fileName);
  };
  const BranchdeleteapiEndpoint = API.getDeleteBranch;
  const { mutate, isLoading: Loading } = useDelete(
    BranchdeleteapiEndpoint,
    onSuccess
  );
  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const fnClear = () => {
    if (branchId) {
      setFormValues(singleBranch);
    } else {
      reset();
      setValue('isActive', true);
    }
  };
  const handleEdit = (item) => {
    if (item?.baseCurrYn === true) {
      setAddBtn(false);
      setEdititem(null);
    } else {
      setAddBtn(true);
      setEdititem(item);
      setTitle(CRUD_ACTION_TYPE.UPDATE);
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  //getting branch data
  const { isLoading: allBranchLoading, refetch } = useQuery(
    [
      `/api/Branch/GetAll?Name=${branchName}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllBranch(res?.data);
      },
      onError: (error) => {
        notifyError(error.response.data.message);
      }
    }
  );

  //getting Organization
  const { data: { data: organiazation = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: (error) => {
        notifyError(error.response.data.message);
      }
    }
  );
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
  let companyData = company?.map((item = {}) => `${item?.id}`);
  const branch_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Branch name is required')
        .max(200, 'Branch name can not be more than 200 characters'),
      companyId: yup
        .mixed()
        .oneOf(companyData ?? [], 'Choose a company')
        .required(),
      email: yup
        .string()
        .trim()
        .matches(/^[a-zA-Z0-9@.]+$ || ""/, 'Invalid email format')
        .max(200, 'Email can not be more than 200 characters'),
      contactnumber: yup
        .string()
        .trim()
        .matches(/^[0-9]+$ || ""/, 'Contact No must contain only numbers')
        .max(20, 'Contact number can not be more than 20 characters'),
      facebookUrl: yup
        .string()
        .trim()
        .max(200, 'Facebook url can not be more than 200 characters'),
      instagramUrl: yup
        .string()
        .trim()
        .max(200, 'Instagram url can not be more than 200 characters'),
      youTubeUrl: yup
        .string()
        .trim()
        .max(200, 'Youtube url can not be more than 200 characters'),
      branchcode: yup
        .string()
        .trim()
        .required('BranchCode is required ')
        .matches(/^[0-9]+$/, 'Branch Code must contain only Number')
        .max(3, 'Branch code  can not be more than 3 characters'),
      organizationId: yup
        .string()
        .trim()
        .required('Organization Name is required')
        .matches(/^[0-9]+$/, 'Organization  Code must contain only Number'),
      shortname: yup
        .string()
        .trim()
        .matches(/^[A-Z]*$/, 'ShortName must contain only capital letters')
        .max(4, 'ShortName  can not be more than 4 characters'),
      currencyInformationId: yup
        .string()
        .trim()
        .required('Currency is required')
        .max(200, 'Youtube url can not be more than 200 characters'),
      address: yup
        .string()
        .trim()
        .required('Address is required')
        .max(200, 'Youtube url can not be more than 200 characters'),
      notiEmail: yup
        .string()
        .trim()
        // .required("address is required")
        .max(200, 'Youtube url can not be more than 200 characters')
    })
    .required();

  // branch create mutation
  const { mutate: branchAddMutate, isLoading: branchLoading } = useMutation(
    (payload) => accountingAxiosInstance.post('/api/Branch/Add', payload),

    {
      onSuccess: (response) => {
        notifySuccess(response?.data?.message);
        reset();
        refetch();
        setSingleBranch(null);
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      }
    }
  );

  // Branch update mutation
  const { mutate: branchUpdateMutate, isLoading: branchUpdateLoading } =
    useMutation(
      (payload) => accountingAxiosInstance.put('/api/Branch/Update', payload),

      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setBranchId('');
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        }
      }
    );
  // Module submit form

  // Get fetch dropdownyear
  const currencydropdownyear = API.currencydropdownyear;
  const {
    data,
    isLoading: IsLoading,
    isError,
    error
  } = useGET(currencydropdownyear);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(branch_schema),
    defaultValues: {
      isActive: true
    },
    values: {
      currencyInformationId: data?.data[0]?.id
    }
  });

  const curencydefaultname = data?.data[0]?.name;
  const onSubmit = (data) => {
    if (branchId) {
      branchUpdateMutate({
        id: branchId,
        companyId: parseInt(data.companyId),
        name: data.name,
        branchCode: data.branchcode,
        shortName: data.shortname,
        address: data.address,
        notificationEmail: data.notiEmail,
        currency: currency ? currency : data?.currency,
        currencyInformationId: Number(data?.currencyInformationId),
        email: data.email,
        contactnumber: data.contactnumber,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        youTubeUrl: data.youTubeUrl,
        isActive: data.isActive
      });
    } else {
      branchAddMutate({
        companyId: parseInt(data.companyId),
        name: data.name,
        branchCode: data.branchcode,
        shortName: data.shortname,
        address: data.address,
        notificationEmail: data.notiEmail,
        currency: currency ? currency : curencydefaultname,
        currencyInformationId: Number(data?.currencyInformationId),
        email: data.email,
        contactnumber: data.contactnumber,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        youTubeUrl: data.youTubeUrl,
        isActive: data.isActive
      });
    }
  };

  const setFormValues = (data) => {
    setValue('companyId', `${data?.companyId}`);
    setValue('name', data?.name);
    setValue('branchcode', `${data?.branchCode}`);
    setValue('shortname', `${data?.shortName}`);
    setValue('address', `${data?.address}`);
    setValue('notiEmail', `${data?.notificationEmail}`);

    setValue('currencyInformationId', `${data?.currencyInformationId}`);
    setValue('currency', `${data?.currency}`);
    setValue('email', `${data?.email}`);
    setValue('contactnumber', `${data?.contactnumber}`);
    setValue('facebookUrl', `${data?.facebookUrl}`);
    setValue('instagramUrl', `${data?.instagramUrl}`);
    setValue('youTubeUrl', `${data?.youTubeUrl}`);
    setOrgId(data?.organizationId);
    setValue('organizationId', `${data?.organizationId}`);
    setValue('isActive', data?.isActive);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setBranchName(searchRef.current.value);
  };
  const clearSearch = () => {
    setPage(1);
    setBranchName('');
    searchRef.current.value = '';
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={BRANCH_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={BRANCH_TXT}
      />

      <div ref={inputFormRef} />

      <div className="row">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <CommonCardHeader
                title={BRANCH_LIST_TXT}
                setSearchLayout={setSearchLayout}
                searchlayout={searchlayout}
                showfilter
                // addbtn={addbtn}
                disabledAdd={true}
                handleExport={handleExport}
                enableExport
                disableAdd={true}
                excelIsLoading={excelLoading}
              />

              {/* Searching Component  ......................*/}
              {searchlayout && (
                <CommonFilterFields
                  fields={searchFields}
                  getSearchFieldsValue={setSearchValues}
                  refetch={refetch}
                />
              )}

              <div className="card-body">
                <CommonTable
                  headings={headings}
                  data={allBranch}
                  // isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default BranchSetup;

