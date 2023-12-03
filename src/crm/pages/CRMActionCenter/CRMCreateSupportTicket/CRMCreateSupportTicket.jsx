import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import { set } from 'nprogress';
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
  const { data, isFetching: userisFetching } = useQuery(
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
      }
    });

  // validation schema
  const createSupportTicketSchema = yup.object().shape({
    supportDescription: yup.string().required('Description is required'),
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

  // Hook Form Initalize
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(createSupportTicketSchema)
  });

  const {
    register: searchRegister,
    handleSubmit: searchHandleSubmit,
    reset: searchReset
  } = useForm();

  const onSubmit = (data) => {
    const payload = {
      b2CUserId: data?.b2CUserId,
      serviceId: data?.serviceId,
      supportTypeId: data?.supportTypeId,
      supportDescription: data?.supportDescription,
      attachment: data?.attachment.length > 0 ? data?.attachment : null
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
    setValue('b2CUserId', data?.id);
    setValue('fullName', data?.fullName);
    setValue('email', data?.email);
    setValue('phone', data?.phone);
    setValue('userCode', data?.userCode);
  };

  const b2CUserId = watch('b2CUserId');

  return (
    <>
      <PageTitle
        activeMenu="Create Support Ticket"
        motherMenu="Action Center"
      />
      <div className="card">
        <div className="card-header d-flex justify-content-between flex-wrap gap-2">
          <h4 className="card-title">Create A Support Ticket</h4>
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
                {Boolean(userisFetching) ? 'Searching...' : 'Search'}
              </button>
            </form>
          </div>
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
                  {/* Customer Email  */}
                  <div className="col-xl-12">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-customerEmail">
                        Customer Email
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-customerEmail"
                          name="val-customerEmail"
                          disabled
                          placeholder="Enter customer email"
                          {...register('email')}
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
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-customerPhone"
                          name="val-customerPhone"
                          disabled
                          placeholder="Enter customer phone number"
                          {...register('phone')}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Support Type​ */}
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
                {/* Customer Name  */}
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
                      disabled={!Boolean(b2CUserId) || supportTicketIsLoading}>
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
    </>
  );
};

export default CRMCreateSupportTicket;
