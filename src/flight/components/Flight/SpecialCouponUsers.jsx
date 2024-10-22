import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import { toast } from 'react-toastify';
import PhoneNumberInputController from '../../../common/components/FormComponents/PhoneNumberInputController';
import crmAPI from '../../../crm/utilities/crmAPI';
import { notifyError } from '../SharedLayouts/Toaster';

const SpecialCouponUsers = ({
  setSpecialCouponUsers,
  couponForUpdate,
  data,
  setData,
  triggerUpdate
}) => {
  const [show, setShow] = useState(false);
  const [searchText, setSearchText] = useState('');

  const handleClose = () => {
    reset();
    setShow(false);
    searchReset();
    setSearchText('');
  };

  const {
    handleSubmit,
    setValue,
    control,
    watch,
    reset,
    register,
    formState: { errors }
  } = useForm();

  const {
    register: searchRegister,
    handleSubmit: searchHandleSubmit,
    reset: searchReset
  } = useForm();

  const searchHandler = (data) => {
    if (data.item) {
      setSearchText(data.item);
    } else {
      setSearchText('');
    }
  };

  const { isFetching: userisFetching } = useQuery(
    ['b2cUserInfo', searchText],
    () =>
      crmAPI.get(`/api/Support/GetB2CUserByPhoneOrEmail?item=${searchText}`),
    {
      enabled: !!searchText,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data?.data);
      },
      onError: (error) => {
        notifyError(error?.response?.data?.message);
        reset();
      }
    }
  );

  const setFormValues = (data) => {
    setValue('userId', data?.id);
    setValue('fullName', data?.fullName);
    setValue('phoneCountryCode', data?.phoneCountryCode);
    setValue('phone', data?.phone);
    setValue('email', data?.email);
    setValue('userCode', data?.userCode);
  };

  const specialCouponDetailsUpdate =
    couponForUpdate?.specialCouponDetails || [];

  useEffect(() => {
    if (couponForUpdate?.id) {
      setData([]);
      setData((prev) => [...prev, ...specialCouponDetailsUpdate]);
    }
  }, [couponForUpdate?.id, triggerUpdate]);

  const onSubmit = (userData, e) => {
    const submitter = e?.nativeEvent?.submitter;
    const isDuplicate = data.some((item) => item.userId === userData.userId);
    const isDuplicateOnUpdate = specialCouponDetailsUpdate.some(
      (item) => item.userId === userData.userId
    );

    if (isDuplicate || isDuplicateOnUpdate) {
      toast.error('This entry already exists.');
      return;
    }

    if (submitter?.name === 'add') {
      setData((prev) => [...prev, userData]);
      handleClose();
    } else {
      setData((prev) => [...prev, userData]);
      reset();
      searchReset();
      setSearchText('');
    }
  };

  const handleDelete = (index) => {
    setData((prevData) => prevData.filter((_, i) => i !== index));
  };

  const userCode = watch('userCode');

  const specialCouponDetails = data.reduce((accumulator, current) => {
    if (!accumulator.some((item) => item?.userId === current?.userId)) {
      accumulator.push({ userId: current?.userId });
    }
    return accumulator;
  }, []);

  useEffect(() => {
    setSpecialCouponUsers(specialCouponDetails);
  }, [data, couponForUpdate?.id]);

  return (
    <div>
      <div className="d-flex justify-content-end">
        <button
          className="btn btn-primary mb-2"
          type="button"
          onClick={() => setShow(true)}>
          Add
        </button>
      </div>

      {data?.length > 0 && (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-priary">
            <tr className="bg-primary text-white">
              <th>User Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th className="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((item, index) => (
              <tr key={index + 1}>
                <td>{item?.userCode}</td>
                <td>{item?.fullName}</td>
                <td>{item?.email}</td>
                <td>{item?.phone}</td>
                <td className="text-center">
                  <button
                    onClick={() => handleDelete(index)}
                    className="btn btn-danger shadow btn-xs sharp"
                    title="Delete">
                    <i className="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
        centered
        size="xl">
        <Modal.Header closeButton>
          <Modal.Title className="pe-5 me-5">B2C User Update</Modal.Title>
        </Modal.Header>

        <Modal.Body className="py-3">
          <div className="d-flex justify-content-end mb-3 form-validation">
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
                {Boolean(searchText) && (
                  <AiOutlineCloseCircle
                    className="search-close"
                    onClick={() => {
                      searchReset();
                      reset();
                      setSearchText('');
                    }}
                  />
                )}
              </div>
              <button type="submit" className="btn btn-primary">
                {userisFetching ? 'Searching...' : 'Search'}
              </button>
            </form>
          </div>

          <div className="form-validation">
            <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
              <div className="row">
                <input
                  type="hidden"
                  className="form-control"
                  id="val-customerId"
                  name="val-customerId"
                  disabled
                  placeholder="Enter customer id"
                  {...register('userId')}
                />
                <div className="col-xl-6">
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
                <div className="col-xl-6">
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
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-customerEmail">
                      Customer Email{' '}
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

                    {/* Customer ID  */}
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-customerPhone">
                      Customer Phone Number{' '}
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <PhoneNumberInputController
                        control={control}
                        name={`phone`}
                        countryCodeKey={'phoneCountryCode'}
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div className="form-validation">
            <form onSubmit={handleSubmit(onSubmit)}>
              <button
                type="submit"
                className="btn btn-primary me-2"
                name="add"
                disabled={!userCode}>
                Add
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                name="addAnother"
                disabled={!userCode}>
                Add Another
              </button>
            </form>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default SpecialCouponUsers;
