import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import AirlinesTable from './AirlinesTable';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';

//Airline create schema
const airline_schema = yup
  .object({
    name: yup
      .string()
      .required('Airline Name is required')
      .max(200, 'Airline Name should not be more than 200 characters')
      .matches(
        /^[a-zA-Z\s]+$/,
        'Airline Name should not contain special characters or numbers'
      ),
    code: yup
      .string()
      .required('Airline Code is required')
      .max(50, 'Airline Code should not be more than 50 characters')
      .matches(
        /^[a-zA-Z0-9]+$/,
        'Airline Code should not contain special characters'
      )
  })
  .required();

const Airlines = () => {
  const [airlineId, setAirlineId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  // Airline submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(airline_schema)
  });

  // Airline List Query
  const {
    data: { data: allAirlines = {} } = {},
    isLoading: allAirlinesLoading,
    refetch
  } = useQuery(
    [
      `/api/Airline/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      }
    }
  );

  // get single airline
  const { refetch: singleRefetch } = useQuery(
    [`/api/Airline/Get/${airlineId}`, airlineId],
    {
      enabled: !!airlineId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      }
    }
  );

  // Post Mutation
  const { mutate: airlinePostMutation, isLoading: airlinePostLoading } =
    useFlightCreate({
      endpoint: '/api/Airline/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: airlineUpdateMutation, isLoading: airlineUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Airline/Update',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!airlineId) {
      airlinePostMutation(data);
    } else {
      data['id'] = airlineId;
      airlineUpdateMutation(data);
    }
  };

  const setFormValue = (airline) => {
    setValue('name', airline?.name);
    setValue('code', airline?.code);
    setValue('isPaymentFirst', airline?.isPaymentFirst);

    setFocus('name');
    window.scrollTo({
      top: 90,
      behavior: 'smooth'
    });
  };

  // airline update handler
  const airlineUpdateHandler = (airlineId) => {
    setAirlineId(airlineId);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airlines"
        motherMenu="Configuration"
        pageContent="Airlines"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {airlineId ? 'Update' : 'Create'} Airline
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleFormSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name">
                          Airline Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter Airline Name"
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
                          htmlFor="val-code">
                          Airline Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-code"
                            name="val-code"
                            placeholder="Enter Airline Code"
                            {...register('code')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isPaymentFirst">
                          Payment First
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isPaymentFirst"
                              {...register('isPaymentFirst')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isPaymentFirst">
                              Yes
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!airlineId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={airlinePostLoading}>
                              {airlinePostLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={airlineUpdateLoading}>
                              {airlineUpdateLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}

                          {airlineId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValue(singleRefetch);
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setAirlineId(null);
                            }}
                            className="btn btn-danger">
                            {airlineId ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Airlines List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <AirlinesTable
                allAirlines={allAirlines}
                airlineUpdateHandler={airlineUpdateHandler}
                allAirlinesLoading={allAirlinesLoading}
                refetch={refetch}
                reset={reset}
                airlineId={airlineId}
                setAirlineId={setAirlineId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Airlines;
