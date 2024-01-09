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

const { BRANCH_TXT, BRANCH_LIST_TXT, CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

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

  const [currency, setCurrency] = useState('');

  const { UPDATE, UPDATING, SAVE, SAVING, CLEAR } = FORM_TEXTS;

  const headings = [
    { label: 'Branch Code', className: 'w-25', key: 'branchCode' },
    { label: ' Branch Name', className: 'w-25', key: 'name' },
    { label: ' Currency', className: 'w-25', key: 'currency' },
    { label: ' Address', className: 'w-25', key: 'address' },
    { label: ' Email', className: 'w-25', key: 'email' },
    {
      label: 'Status',
      className: ' text-center',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              <span className="text-white p-2 rounded">
                <RiCloseCircleFill className="text-danger fs-2" />
              </span>
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              <span className="text-white  p-2 rounded  ">
                <RiCheckboxCircleFill className="text-success fs-2" />
              </span>
            </CommonTooltip>
          );
        }
      }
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

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: branchUpdateHandler,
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {branchId ? 'Update' : 'Add'} Branch
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-branchName">
                          Branch Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-branchName"
                            name="val-branchName"
                            placeholder="Enter branch name"
                            autoComplete={'val-branchName'}
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-modulename">
                          Organization Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-skill"
                            name="val-skill"
                            {...register('organizationId')}
                            onChange={(e) => {
                              setOrgId(e.target.value);
                              if (e?.target?.value) {
                                clearErrors('organizationId');
                              }
                            }}>
                            <option value={''} hidden>
                              Please select organization
                            </option>
                            {organiazation?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.organizationId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-modulename">
                          Company Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-skill"
                            name="val-skill"
                            {...register('companyId')}>
                            <option value={''} hidden>
                              Please select company
                            </option>
                            {company?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.companyId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-email">
                          Email
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="email"
                            className="form-control"
                            id="val-email"
                            name="val-email"
                            placeholder="Enter email address"
                            {...register('email')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.email?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          Branch Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-youtube"
                            name="val-youtube"
                            placeholder="Enter Branch Code "
                            {...register('branchcode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.branchcode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          Short Name
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter Short Name"
                            {...register('shortname')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.shortname?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          Currency
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6 ">
                          <select
                            {...register('currencyInformationId')}
                            className=" form-select"
                            name="currencyInformationId"
                            onChange={(e) => {
                              const selectedName =
                                e.target.options[e.target.selectedIndex].text;
                              setCurrency(selectedName);
                            }}>
                            {data?.data?.map((item, index) => (
                              <option value={item.id} key={index}>
                                {item?.name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.currency?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-contactNo">
                          Contact No
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-contactNo"
                            name="val-contactNo"
                            placeholder="Enter Contact Number"
                            {...register('contactnumber')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.contactnumber?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-facebook">
                          Facebook
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-facebook"
                            name="val-facebook"
                            placeholder="Enter Facebook url"
                            {...register('facebookUrl')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.facebookUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-instagram">
                          Instagram
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-instagram"
                            name="val-instagram"
                            placeholder="Enter instagram url"
                            {...register('instagramUrl')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.instagramUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          YouTube
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-youtube"
                            name="val-youtube"
                            placeholder="Enter youtube url"
                            {...register('youTubeUrl')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.youTubeUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          Address <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-address"
                            name="val-address"
                            placeholder="Enter Address "
                            {...register('address')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.address?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          Notification Email
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-notiEmail"
                            name="val-notiEmail"
                            placeholder="Enter notification email "
                            {...register('notiEmail')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.notiEmail?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube">
                          Status
                        </label>
                        <div className="col-lg-6 mt-3">
                          <div className="d-flex align-center gap-2">
                            <input
                              type="checkbox"
                              id="val-isActive"
                              name="val-isActive"
                              placeholder="Enter isActive "
                              {...register('isActive')}
                              // checked
                            />
                            <label htmlFor="val-isActive" className="p-0 m-0">
                              Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!branchId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={branchLoading}>
                              {branchLoading ? SAVING : SAVE}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={branchUpdateLoading}>
                              {branchUpdateLoading ? UPDATING : UPDATE}
                            </button>
                          )}
                          {/* {branchId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singleBranch);
                              }}
                              className="btn btn-info"
                            >
                              {CLEAR}
                            </button>
                          )} */}
                          <button
                            type="button"
                            onClick={fnClear}
                            className="btn btn-danger">
                            {CLEAR}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">{BRANCH_LIST_TXT}</h4>
              {/* <div className="col-lg-4 d-flex gap-2 justify-content-end">
              <div className="search-input">
                <input
                  type="text"
                  className="form-control"
                  id="val-search"
                  name="val-search"
                  placeholder="Search"
                  ref={searchRef}
                />
                {Boolean(branchName) && (
                  <AiOutlineCloseCircle
                    className="search-close"
                    onClick={() => clearSearch()}
                  />
                )}
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                onClick={() => searchHandler()}
              >
                Search
              </button>
            </div> */}
            </div>
            <div className="card-body">
              <CommonTable
                headings={headings}
                data={allBranch}
                isLoading={branchLoading}
                actionIcons={actionIcons}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                // refetch={Rfetech}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default BranchSetup;
