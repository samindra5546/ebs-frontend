import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import AirportTable from '../../components/AdminPanel/AirportTable';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';

const Airport = () => {
  const [airportId, setAirportId] = useState('');
  const [countryId, setCountryId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  // airport List Query
  const {
    data: { data: allAirports = {} } = {},
    isLoading: allAirportsLoading,
    refetch
  } = useQuery(
    [
      `/api/Airport/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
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

  // get single airport
  const { refetch: singleRefetch } = useQuery(
    [`/api/Airport/Get/${airportId}`, airportId],
    {
      enabled: !!airportId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      }
    }
  );

  // get all countries
  const { data: { data: allCountries = [] } = {} } = useQuery([
    '/api/Country/DropdownForCountries'
  ]);

  // get all cities
  const { data: { data: allCities = [] } = {} } = useQuery(
    [`/api/Airport/DropdownForCitiesByCountryId/${countryId}`],
    {
      enabled: !!countryId
    }
  );

  //airport create schema
  const citiesData = allCities.map((city) => city?.id);
  const countriesData = allCountries.map((country) => country?.id);
  const airport_schema = yup
    .object({
      name: yup
        .string()
        .required('Airport Name is required')
        .max(200, 'Airport Name should not be more than 200 characters')
        .matches(
          /^[a-zA-Z\s]+$/,
          'Airport Name should not contain special characters or numbers'
        ),
      code: yup
        .string()
        .required('Airport Code is required')
        .max(50, 'Airport Code should not be more than 50 characters')
        .matches(
          /^[a-zA-Z0-9]+$/,
          'Airport Code should not contain special characters'
        ),
      countryId: yup
        .mixed()
        .oneOf(countriesData ?? [], 'Choose a Country')
        .required(),
      cityId: yup
        .mixed()
        .oneOf(citiesData ?? [], 'Choose a City')
        .required()
    })
    .required();

  // airport submit form
  const { control, handleSubmit, setValue, setFocus, reset, watch } = useForm({
    mode: 'all',
    resolver: yupResolver(airport_schema)
  });

  const country_id = watch('countryId');

  useEffect(() => {
    if (country_id) {
      setCountryId(country_id);
    } else {
      setCountryId('');
    }
  }, [country_id]);

  // Post Mutation
  const { mutate: airportPostMutation, isLoading: airportPostLoading } =
    useFlightCreate({
      endpoint: '/api/Airport/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: airportUpdateMutation, isLoading: airportUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Airport/Update',
      onSuccess: () => {
        setAirportId();
        refetch();
        reset();
      }
    });

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!airportId) {
      airportPostMutation(data);
    } else {
      data.id = airportId;
      airportUpdateMutation(data);
    }
  };

  const setFormValue = (airport) => {
    inputFields.forEach(({ name }) => {
      setValue(name, airport[name]);
    });

    setFocus(inputFields[0].name);
    window.scrollTo({
      top: 90,
      behavior: 'smooth'
    });
  };

  // airport update handler
  const airportUpdateHandler = (airportId) => {
    setAirportId(airportId);
  };

  const inputFields = [
    {
      name: 'name',
      label: 'Airport Name',
      required: true
    },
    {
      name: 'countryId',
      label: 'Country',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: allCountries
      }
    },
    {
      name: 'code',
      label: 'Airport Code',
      required: true
    },
    {
      name: 'cityId',
      label: 'City',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: allCities
      }
    },
    {
      name: 'isDomestic',
      label: 'Is Domestic',
      switchLabel: 'Is Domestic',
      controller: SwitchInputController
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airport"
        motherMenu="Configuration"
        pageContent="Airport"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {airportId ? 'Update' : 'Create'} Airport
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleFormSubmit)}>
                  <SimpleFormBuilder
                    formInputs={inputFields}
                    control={control}
                  />

                  <SimpleFormActions
                    saveText={'Save'}
                    isLoading={airportPostLoading || airportUpdateLoading}
                    onFormReset={() => {
                      reset();
                      setAirportId(null);
                    }}
                    onUpdateReset={() => singleRefetch()}
                    isUpdating={!!airportId}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Airports List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <AirportTable
                data={allAirports}
                updateHandler={airportUpdateHandler}
                dataLoading={allAirportsLoading}
                refetch={refetch}
                reset={reset}
                id={airportId}
                setId={setAirportId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Airport;
