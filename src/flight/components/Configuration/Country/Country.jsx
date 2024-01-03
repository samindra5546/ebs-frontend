import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import CountryTable from './CountryTable';

const Country = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [countryId, setCountryId] = useState(null);

  //getting country data
  const {
    refetch,
    isLoading: countryDataLoading,
    data: { data: countryData = {} } = {}
  } = useQuery(
    [
      `/api/Country/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting single country data
  const { refetch: singleRefetch } = useQuery(
    [`/api/Country/Get/${countryId}`],
    {
      enabled: !!countryId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      }
    }
  );

  // Add Mutation
  const { mutate: addCountryMutation, isLoading: addCountryLoading } =
    useFlightCreate({
      endpoint: '/api/Country/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateCountryMutation, isLoading: updateCountryLoading } =
    useFlightUpdate({
      endpoint: '/api/Country/Update',
      onSuccess: () => {
        setCountryId(null);
        refetch();
        reset();
      }
    });

  // Country validation schema
  const countrySchema = yup
    .object({
      name: yup
        .string()
        .required('Country Name is required')
        .max(200, 'Country Name should not be more than 200 characters')
        .matches(
          /^[a-zA-Z\s]+$/,
          'Country Name should not contain special characters or numbers'
        ),
      nationality: yup
        .string()
        .required('Country nationality is required')
        .max(200, 'Country nationality should not be more than 200 characters')
        .matches(
          /^[a-zA-Z\s]+$/,
          'Country nationality should not contain special characters or numbers'
        ),
      shortCode: yup
        .string()
        .required('Country code is required')
        .max(5, 'Country code should not be more than 5 characters')
        .min(1, 'Country code should not be more than 5 characters')
    })
    .required();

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
    resolver: yupResolver(countrySchema)
  });

  const formSubmitHandler = (data) => {
    console.log(data);
    if (!countryId) {
      addCountryMutation({ ...data });
    } else {
      updateCountryMutation({
        id: countryId,
        ...data
      });
    }
  };

  const setFormValues = (data) => {
    setValue('name', data?.name);
    setValue('shortCode', data?.shortCode);
    setValue('nationality', data?.nationality);
  };

  const selectForUpdateHandler = (id) => {
    setCountryId(id);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Country" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {countryId ? 'Update' : 'Create'} Country
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name">
                          Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter name"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Shortcode input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-shortCode">
                          Short Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-shortCode"
                            name="val-shortCode"
                            placeholder="Enter short code"
                            {...register('shortCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.shortCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* name input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-nationality">
                          Nationality
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-nationality"
                            name="val-nationality"
                            placeholder="Enter nationality"
                            {...register('nationality')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.nationality?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!countryId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addCountryLoading}>
                              {addCountryLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateCountryLoading}>
                              {updateCountryLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}

                          {countryId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                singleRefetch();
                              }}>
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setCountryId(null);
                            }}
                            className="btn btn-danger">
                            {countryId ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Country List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CountryTable
                data={countryData}
                dataLoading={countryDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={selectForUpdateHandler}
                refetch={refetch}
                countryId={countryId}
                setCountryId={setCountryId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Country;
