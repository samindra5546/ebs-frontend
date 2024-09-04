import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import PhoneNumberInputController from '../../../../common/components/FormComponents/PhoneNumberInputController';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import useCrmCreate from '../../../hooks/useCrmCreate';

const CRMCreateSupportTicket = () => {
  // serach text
  const [searchTxt, setSearchTxt] = useState('');

  //.........getting Services type data.........//
  const { data: { data: servicesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForB2CServiceCode'
  ]);

  //.........getting Services type data.........//
  const { data: { data: supportsData = [] } = {} } = useQuery([
    '/api/Support/DropdownForSupportType'
  ]);

  //.........getting user data loading.........//
  const { isFetching: userisFetching } = useQuery(
    [`/api/Support/GetB2CUserByPhoneOrEmail?item=${searchTxt}`, searchTxt],

    {
      enabled: !!searchTxt,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      }
    }
  );
  // POST mutate
  const { mutate: supportTicketMutate, isLoading: supportTicketIsLoading } =
    useCrmCreate({
      endpoint: '/api/Support/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        setSearchTxt('');
      }
    });

  // validation schema
  const createSupportTicketSchema = yup.object().shape({
    phone: yup.string().trim().required('Phone is required'),
    email: yup
      .string()
      .required('Email is required')
      .matches(
        /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/,
        'Invalid mail address'
      ),
    supportDescription: yup.string().trim().required('Description is required'),
    serviceId: yup
      .string()
      .required('Service is required')
      .oneOf(
        servicesData.map((service) => `${service?.id}`),
        'Choose Service Code'
      ),
    supportTypeId: yup
      .string()
      .required('Support is required')
      .oneOf(
        supportsData.map((support) => `${support?.id}`),
        'Choose Support Type'
      )
  });

  // submit Form
  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(createSupportTicketSchema)
  });
  // user search form
  const {
    register: searchRegister,
    handleSubmit: searchHandleSubmit,
    reset: searchReset
  } = useForm();

  const onSubmit = (data) => {
    const payload = {
      ...data,
      attachment: data?.attachment.length > 0 ? data?.attachment[0] : null
    };
    supportTicketMutate(payload);
  };

  const searchHandler = (data) => {
    if (data.item) {
      setSearchTxt(data.item);
    } else {
      setSearchTxt('');
    }
  };

  const setFormValues = (data) => {
    setValue('b2cUserId', data?.id);
    setValue('fullName', data?.fullName);
    setValue('phoneCountryCode', `${data?.phoneCountryCode}`);
    setValue('phone', `${data?.phone}`);
    setValue('email', `${data?.email}`);
    setValue('userCode', data?.userCode);
  };

  const b2cUserId = watch('b2cUserId');

  return (
    <>
      <PageTitle
        activeMenu="Create Support Ticket"
        motherMenu="Action Center"
      />
        <FormPermissionWrapper addComponentCode={CrmComponentCode?.Add}>
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Create A Support Ticket</h4>
              <PermissionWrapper componentCode={CrmComponentCode?.View}>
              <div className="">
                <form
                  className="d-flex gap-2 justify-content-end"
                  onSubmit={searchHandleSubmit(searchHandler)}>
                  <div className="search-input ">
                    <input
                      type="text"
                      className="form-control"
                      id="val-search"
                      name="val-search"
                      placeholder="Enter Customer Email or Phone"
                      {...searchRegister('item')}
                    />
                    {Boolean(searchTxt) && (
                      <AiOutlineCloseCircle
                        className="search-close"
                        onClick={() => {
                          searchReset();
                          setSearchTxt('');
                        }}
                      />
                    )}
                  </div>
                  <button type="submit" className="btn btn-primary">
                    {userisFetching ? 'Searching...' : 'Search'}
                  </button>
                </form>
              </div>
              </PermissionWrapper>

            </div>
            <div className="card-body table-container pt-3">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-4">
                      {/* Customer Name  */}
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="val-customerName">
                            Customer Name
                          </label>
                          <div className="col-lg-12">
                            <input
                              type="text"
                              className="form-control"
                              id="val-customerName"
                              name="val-customerName"
                              disabled
                              placeholder="Enter customer name"
                              {...register('fullName')}
                            />
                          </div>
                        </div>
                      </div>
                      {/* Customer Email  */}
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="val-customerEmail">
                            Customer Email
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-12">
                            <input
                              type="text"
                              className="form-control"
                              id="val-customerEmail"
                              name="val-customerEmail"
                              placeholder="Enter customer email"
                              disabled
                              {...register('email')}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.email?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      {/* Services */}
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="serviceId">
                            Select Service
                            <span className="text-danger">&nbsp;*</span>
                          </label>

                          <div className="col-lg-12">
                            <select
                              className="form-select"
                              id="serviceId"
                              name="serviceId"
                              {...register('serviceId')}>
                              <option value={''} hidden>
                                Select Service
                              </option>
                              {servicesData?.map(({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              ))}
                            </select>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.serviceId?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-4">
                      {/* Customer ID  */}
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="val-customerId">
                            Customer ID
                          </label>
                          <div className="col-lg-12">
                            <input
                              type="text"
                              className="form-control"
                              id="val-customerId"
                              name="val-customerId"
                              disabled
                              placeholder="Enter customer id"
                              {...register('userCode')}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Customer Phone Number  */}
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="val-customerPhone">
                            Customer Phone Number
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-12">
                            <PhoneNumberInputController
                              control={control}
                              name={`phone`}
                              countryCodeKey={'phoneCountryCode'}
                            />
                          </div>
                        </div>
                      </div>
                      {/* Support Type */}
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-12 col-form-label"
                            htmlFor="supportTypeId">
                            Select Support Type
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-12">
                            <select
                              className="form-select"
                              id="supportTypeId"
                              name="supportTypeId"
                              {...register('supportTypeId')}>
                              <option value={''} hidden>
                                Select Support Type
                              </option>
                              {supportsData?.map(({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              ))}
                            </select>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.supportTypeId?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* support Description  */}
                    <div className="col-xl-8">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-description">
                          Description
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-description"
                            name="val-description"
                            rows="5"
                            placeholder="Type support description here…​"
                            {...register('supportDescription')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supportDescription?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Attachment  */}
                    <div className="col-xl-8">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-attachment">
                          Attachment
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="file"
                            className="form-control"
                            id="val-attachment"
                            name="val-attachment"
                            {...register('attachment')}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-8">
                      <div className="d-flex gap-2">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={!b2cUserId || supportTicketIsLoading}>
                          {supportTicketIsLoading ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            reset();
                            setSearchTxt('');
                          }}>
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
    </>
  );
};

export default CRMCreateSupportTicket;
