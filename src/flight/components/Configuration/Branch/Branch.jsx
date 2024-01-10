import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import { validateEmail } from '../../../../utilities/validationUtils';
import flightAPI from '../../../helpers/flightAPI';
import mutationToaster from '../../../helpers/mutationToaster';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import BranchTable from './BranchTable';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';

const Branch = () => {
  const [branchId, setBranchId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleBranch, setSingleBranch] = useState({});
  const [orgId, setOrgId] = useState('');

  //getting branch data
  const {
    isLoading: allBranchLoading,
    refetch,
    data: allBranch
  } = useQuery(
    [
      `/api/Branch/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //get by id Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/Branch/Get/${branchId}`],

    {
      enabled: !!branchId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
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
  //getting Organization
  const { data: { data: currency = [] } = {} } = useQuery([
    `/api/Currency/DropdownForCurrencies`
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
  let companyData = company?.map((item = {}) => `${item?.id}`);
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
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email can not be more than 200 characters'),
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
        .max(200, 'Facebook url can not be more than 200 characters'),
      instagramUrl: yup
        .string()
        .trim()
        .max(200, 'Instagram url can not be more than 200 characters'),
      youTubeUrl: yup
        .string()
        .trim()
        .max(200, 'Youtube url can not be more than 200 characters')
    })
    .required();

  // ADD mutation
  const { mutate: branchAddMutate, isLoading: branchLoading } = useFlightCreate(
    {
      endpoint: '/api/Branch/Add',
      onSuccess: () => {
        reset();
        refetch();
        setSingleBranch(null);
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

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors }
  } = useForm({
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

  // branch update handler
  const branchUpdateHandler = (data) => {
    reset();
    setBranchId(data);
  };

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
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Branch Name */}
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
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Organization Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-organizationId">
                          Organization Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-organizationId"
                            name="val-organizationId"
                            {...register('organizationId')}
                            onChange={(e) => setOrgId(e.target.value)}>
                            <option value={''} hidden>
                              Please select organization
                            </option>
                            {organiazation?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {/* Company Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-companyId">
                          Company Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-companyId"
                            name="val-companyId"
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
                      {/* Email */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-email">
                          Email
                          <span className="text-danger">&nbsp;*</span>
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
                      {/* Branch Code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-branchCode">
                          Branch Code
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-branchCode"
                            name="val-branchCode"
                            placeholder="Enter branch code"
                            {...register('branchCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.branchCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Short Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-shortName">
                          Short Name
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-shortName"
                            name="val-shortName"
                            placeholder="Enter branch code"
                            {...register('shortName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.shortName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Currency */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-currencyInformationId">
                          Currency
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-currencyInformationId"
                            name="val-currencyInformationId"
                            {...register('currencyInformationId')}>
                            <option value={''} hidden>
                              Please select one
                            </option>
                            {currency?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {/* status  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isActive">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isActive"
                              {...register('isActive')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isActive">
                              Active
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* Contact No */}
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
                      {/* Facebook */}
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
                      {/* Instagram */}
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
                      {/* YouTube */}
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

                      {/* Notification Email */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-notificationEmail">
                          Notification Email
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-notificationEmail"
                            name="val-notificationEmail"
                            placeholder="Enter notification email"
                            {...register('notificationEmail')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.notificationEmail?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Address */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-address">
                          Address
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control  no-resize"
                            id="val-address"
                            name="val-address"
                            rows="3"
                            placeholder="Write address here..."
                            {...register('address')}></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.address?.message}
                            </p>
                          )}
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.address?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* action  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!branchId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={branchLoading}>
                              {branchLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={branchUpdateLoading}>
                              {branchUpdateLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}
                          {branchId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleDataRefetch();
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setBranchId('');
                            }}
                            className="btn btn-danger">
                            {branchId ? 'Cancel' : 'Reset'}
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Branches List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <BranchTable
                allBranch={allBranch}
                dataLoading={allBranchLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={branchUpdateHandler}
                refetch={refetch}
                reset={reset}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Branch;
