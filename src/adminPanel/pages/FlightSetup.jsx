import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TimePickerController from '../../common/components/FormComponents/TimePickerController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../flight/helpers/flightAPI';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const formatDays = (activeDays = []) => {
  if (activeDays?.length === 0) return 'S · M · T · W · T · F · S';
  const allDays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  const shortDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const activeSet = new Set(activeDays);

  return allDays
    .map((day, i) => (activeSet.has(day) ? shortDays[i] : '-'))
    .join(' · ');
};

const getTimeDifference = (start, end) => {
  if (!start || !end) return '';
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);

  const startDate = new Date();
  startDate.setHours(startH, startM, 0, 0);

  const endDate = new Date();
  endDate.setHours(endH, endM, 0, 0);

  let diffMs = endDate - startDate;

  // if end time is smaller than start, assume next day
  if (diffMs < 0) {
    diffMs += 24 * 60 * 60 * 1000;
  }

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMinutes / 60)
    .toString()
    .padStart(2, '0');
  const minutes = (diffMinutes % 60).toString().padStart(2, '0');

  return `${hours}:${minutes}`;
};

const FlightSetup = () => {
  const [flightId, setFlightId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    isFeatured: true,
    isActive: true
  };

  const schema = yup
    .object()
    .shape({
      slugId: yup
        .number()
        .typeError('Please select a Slug')
        .required('Please select a Slug'),
      price: validateNumber().required('Price is required'),
      airlineId: validateNumber().required('Airline is required'),
      days: yup
        .array()
        .nullable()
        .transform((val) => (val === '' ? [] : val)),
      departureTime: yup.string().trim().required('Departure Time is required'),
      arrivalTime: yup.string().trim().required('Arrival Time is required'),
      departureAirportId: yup
        .string()
        .required('Departure airport is required')
        .test(
          'notSame',
          'Departure and Arrival can not be same',
          (value, context) => {
            return context?.parent?.arrivalAirportId !== value;
          }
        ),
      arrivalAirportId: yup
        .string()
        .required('Arrival airport is required')
        .test(
          'notSame',
          'Departure and Arrival can not be same',
          (value, context) => {
            return context?.parent?.departureAirportId !== value;
          }
        ),
      flightTypeId: validateNumber().required('Flight type is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: {
      ...defaultValues,
      arrivalAirportId: null,
      departureAirportId: null
    }
  });

  const duration = getTimeDifference(
    watch('departureTime'),
    watch('arrivalTime')
  );

  useEffect(() => {
    if (duration) setValue('duration', duration);
  }, [duration, setValue]);

  const {
    data: { data: allFlights = {} } = {},
    isLoading: allFlightsLoading,
    refetch
  } = useQuery(
    [
      `/api/Flights/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  // get flight types
  const { data: { data: flightTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  const { refetch: singleRefetch } = useQuery(
    [`/api/Flights/Get/${flightId}`, flightId],
    {
      enabled: !!flightId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setFlightId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const selectedFlightTypeId = watch('flightTypeId');
  const isDomestic = selectedFlightTypeId === 1;
  
  
  const handleAirportCodeFlightTypeParams = () =>
    isDomestic !== null ? `IsDomestic=${isDomestic}` : '';

  const { data: { data: { data: airports = [] } = {} } = {}, } = useQuery(
    [`airport-with-code-${selectedFlightTypeId}`],
    () =>
      flightAPI.get(
        `/api/CommonDropdown/DropdownForAirportsWithCode?${handleAirportCodeFlightTypeParams()}`
      ), 
      
  );


  const { data: { data: slugs = [] } = {} } = useQuery([
    '/api/Slugs/GetDropdownForSlugs'
  ]);

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/Airline/DropdownForAirlines'
  ]);

  // Post Mutation
  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Flights/Add',
      onSuccess: () => {
        refetch();
        reset({ ...defaultValues });
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Flights/Update',
      onSuccess: () => {
        setFlightId();
        refetch();
        reset({ ...defaultValues });
      }
    });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/Flights/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  // Form submit handler
  const handleFormSubmit = (data) => {
    const payload = { ...data, days: data.days?.map((d) => d.name) };

    if (!flightId) {
      createMutation(payload);
    } else {
      payload.id = flightId;
      updateMutation(payload);
    }
  };

  const setFormValue = (data) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setValue(
      'days',
      data.days?.map((d) => ({ id: d, name: d }))
    );

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    reset({ ...defaultValues });
  };

  const inputFields = [
    {
      name: 'slugId',
      label: 'Slug',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: slugs
      }
    },
    {
      name: 'price',
      required: true
    },
    {
      name: 'airlineId',
      label: 'Airline',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airlines
      }
    },
    {
      name: 'days',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: [
          { id: 'Saturday', name: 'Saturday' },
          { id: 'Sunday', name: 'Sunday' },
          { id: 'Monday', name: 'Monday' },
          { id: 'Tuesday', name: 'Tuesday' },
          { id: 'Wednesday', name: 'Wednesday' },
          { id: 'Thursday', name: 'Thursday' },
          { id: 'Friday', name: 'Friday' }
        ]
      }
    },
    {
      name: 'duration',
      inputProps: { readOnly: true }
    },
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: flightTypes
      }
    },
    {
      name: 'departureAirportId',
      label: 'Departure Airport',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        isClearable: true,
        labelKey: 'name',
        valueKey: 'code',
        options: airports
      }
    },
    {
      name: 'arrivalAirportId',
      label: 'Arrival Airport',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        isClearable: true,
        labelKey: 'name',
        valueKey: 'code',
        options: airports
      }
    },
    {
      name: 'departureTime',
      controller: TimePickerController,
      required: true,
      inputProps: { isSecond: false }
    },
    {
      name: 'arrivalTime',
      controller: TimePickerController,
      required: true,
      inputProps: { isSecond: false }
    },
    {
      name: 'isFeatured',
      switchLabel: 'Is Featured',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'slugName'
    },
    {
      field: 'airlineName'
    },
    {
      field: 'isFeatured',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          isActive={value}
          activeText="Yes"
          inactiveText="No"
        />
      )
    },
    {
      field: 'departureTime',
      renderCell: ({ value }) => value?.slice(0, 5)
    },
    {
      field: 'departureAirportName'
    },
    {
      field: 'arrivalTime',
      renderCell: ({ value }) => value?.slice(0, 5)
    },
    {
      field: 'arrivalAirportName'
    },
    {
      field: 'duration'
    },
    {
      field: 'days',
      headerName: 'Days (S M T W T F S)',
      renderCell: ({ value }) => <div>{formatDays(value)}</div>
    },
    {
      field: 'price'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      bodyClasses: 'text-center',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setFlightId(row?.id)}
              disabled={flightId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            <button
              onClick={() => handleDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Flights"
        motherMenu="Route Wise Page"
        pageContent="Flights"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={flightId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {flightId ? 'Update' : 'Create'} Flight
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
                      isLoading={createLoading || updateLoading}
                      onFormReset={() => {
                        reset({ ...defaultValues });
                        setFlightId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!flightId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper permissionCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Flights List</h4>
                <TableSearchBar placeholderText="Slug or Airline" />
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={allFlights?.data}
                  tableLoading={allFlightsLoading}
                />

                <TablePagination
                  totalPages={allFlights?.totalPages}
                  totalRecords={allFlights?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default FlightSetup;

