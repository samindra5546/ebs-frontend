import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../common/components/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { MeetAndGreetComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import {
  getCurrentUTCMinDate,
  prettyDateTime
} from '../../utilities/dateFormatter';
import { validateDate } from '../../utilities/validationUtils';
import InquiryRequestSearch from '../components/Inquiry/Response/InquiryRequestSearch';
import SendInquiryResponseEmail from '../components/Inquiry/Response/SendInquiryResponseEmail';
import useGreetingsUpdate from '../hooks/useGreetingsUpdate';

const INQUIRY_DECLINED_STATUS = 2;
const INQUIRY_CLOSED_STATUS = 4;

const GreetingsInquiryRequestResponse = () => {
  const { inquiryId = 0 } = useParams();
  const [idForEmail, setIdForEmail] = useState(false);
  const { page, size } = useUrlPagination();
  const [bookingIdQuery, setBookingIdQuery] = useState(inquiryId);
  const [bookingCodeQuery, setBookingCodeQuery] = useState('');
  const [inquiryResponseId, setInquiryResponseId] = useState(null);

  const handleBookingCodeChange = (code = '') => {
    setBookingCodeQuery(code);
    setBookingIdQuery(0);
  };

  //#region Inquiry Response Forms
  const inquiryResponseSchema = yup
    .object()
    .shape({
      inquiryRegistration: yup
        .object()
        .shape({
          numberOfTravelers: yup
            .number('Number of travellers is required')
            .typeError('Number of travellers must be a number')
            .integer('Number of travellers must be a whole number')
            .min(1, 'Number of travellers must be greater than 0')
            .max(999, 'Number of travellers must not more than 3 digits')
            .required('Number of travellers is required'),
          flightNumber: yup
            .string()
            .trim()
            .max(100, 'Maximum length is 100 characters')
            .required('Flight number is required'),
          flightDate: validateDate().required('Flight date is required'),
          airportCode: yup.string().trim().required('Airport is required')
        })
        .required(),
      inquiryResponse: yup
        .object()
        .shape({
          inquiryStatus: yup
            .number('Status is required')
            .required('Status is required')
            .transform((p, o) => (o === '' ? null : p)),
          responseMessage: yup
            .string()
            .trim()
            .required('Response message is required')
            .max(200, 'Response message should be less than 200 characters'),
          nextReminderDate: yup
            .string()
            .when('inquiryStatus', (value, schema) =>
              value[0] !== INQUIRY_CLOSED_STATUS &&
              value[0] !== INQUIRY_DECLINED_STATUS
                ? validateDate()
                    .required('Next reminder date is required')
                    .test(
                      'journeyDate',
                      'Next reminder date cannot exceed Journey Date',
                      function (val) {
                        const nextDate = new Date(
                          val.getTime() + val.getTimezoneOffset() * 60000
                        );
                        const journeyDate = moment(flightFormDate)
                          .subtract(1, 'days')
                          .endOf('day')
                          .toDate();

                        return (
                          !journeyDate || moment(nextDate).isBefore(journeyDate)
                        );
                      }
                    )
                    .min(
                      getCurrentUTCMinDate(),
                      'Must be greater than current date time'
                    )
                : schema.notRequired()
            )
        })
        .required()
    })
    .required();

  const { control, handleSubmit, setValue, reset, watch, clearErrors } =
    useForm({
      resolver: yupResolver(inquiryResponseSchema),
      mode: 'onChange',
      defaultValues: { inquiryResponse: { id: 0 } }
    });

  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/Inquiry/DropdownForInquiryResponseStatus'
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/GetDropdownForMappedAirports'
  ]);

  //get by booking id inquiry history list
  const { data: { data: inquiryResponse } = {} } = useQuery(
    [
      `/api/Inquiry/GetResponseById?id=${inquiryResponseId}&bookingId=${bookingIdQuery}`
    ],

    {
      enabled: !!inquiryResponseId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setInquiryResponseFormValues(data);
      }
    }
  );

  const flightFormDate = watch('inquiryRegistration.flightDate');

  const formInputs = [
    {
      name: 'inquiryRegistration.customerName',
      label: 'Customer Name',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'inquiryRegistration.email',
      label: 'Customer Email',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'inquiryRegistration.phone',
      label: 'Customer Phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode',
        readOnly: true
      }
    },
    {
      name: 'inquiryRegistration.flightNumber',
      label: 'Flight Number',
      required: true
    },
    {
      name: 'inquiryRegistration.flightDate',
      label: 'Flight Date',
      controller: DatePickerController,
      required: true,
      inputProps: {
        dateOnly: true,
        min: new Date()
      }
    },
    {
      name: 'inquiryRegistration.airportCode',
      label: 'Airport',
      required: true,
      inputProps: {
        options: airports,
        valueKey: 'code'
      },
      controller: ReactSelectInputController
    },
    {
      name: 'inquiryRegistration.numberOfTravelers',
      label: 'Number of Travellers',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'inquiryResponse.nextReminderDate',
      label: 'Next Reminder Date',
      required:
        watch('inquiryResponse.inquiryStatus') !== `${INQUIRY_CLOSED_STATUS}`,
      controller: DatePickerController,
      inputProps: {
        min: new Date(),
        max: flightFormDate
          ? moment(flightFormDate).subtract(1, 'days').endOf('day').toDate()
          : null,
        readOnly:
          watch('inquiryResponse.inquiryStatus') === `${INQUIRY_CLOSED_STATUS}`
      }
    },
    {
      name: 'inquiryResponse.inquiryStatus',
      label: 'Status',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: inquiryResponseStatus
      }
    },
    {
      name: 'inquiryResponse.responseMessage',
      label: 'Response Message',
      required: true,
      controller: TextAreaInputController
    }
  ];

  const inquiryStatus = watch('inquiryResponse.inquiryStatus');
  useEffect(() => {
    if (inquiryStatus === `${INQUIRY_CLOSED_STATUS}`) {
      setValue('inquiryResponse.nextReminderDate', null);
      return;
    }
  }, [inquiryStatus]);

  const setFormValues = (data = {}) => {
    reset();
    [
      'requestCode',
      'requestDate',
      'customerName',
      'email',
      'phone',
      'phoneCountryCode',
      'flightNumber',
      'flightDate',
      'numberOfTravelers',
      'airportCode'
    ].map((e) => {
      setValue(`inquiryRegistration.${e}`, data[e]);
    });
  };

  const setInquiryResponseFormValues = (data) => {
    clearErrors();
    setValue('inquiryResponse.id', data?.id);
    setValue('inquiryResponse.inquiryStatus', data?.inquiryStatus);
    setValue('inquiryResponse.responseMessage', data?.responseMessage);
    setValue('inquiryResponse.nextReminderDate', data?.nextReminderDate);

    window.scrollTo({
      behavior: 'smooth',
      top: 360
    });
  };
  //#endregion

  //#region Greetings Inquiry Request Response Queries
  const {
    data: { data: inquiryRequestDetails = {} } = {},
    isLoading: inquiryRequestDetailsLoading,
    refetch: refetchInquiryRequestDetails
  } = useQuery(
    [
      `/api/Inquiry/GetGreetingBookingInfoForInquiryResponse?BookingId=${bookingIdQuery}&BookingCode=${bookingCodeQuery}`,
      bookingIdQuery,
      bookingCodeQuery
    ],
    {
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  const {
    data: { data: allInquiryRequestResponseHistory = {} } = {},
    isLoading: allInquiryRequestResponseHistoryLoading,
    refetch: refetchAllInquiryRequestResponseHistory
  } = useQuery([
    `/api/Inquiry/GetGreetingInquiryResponseList?RequestId=${bookingIdQuery}&RequestCode=${bookingCodeQuery}&PageNumber=${page}&PageSize=${size}`
  ]);

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'responseDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'responseMessage'
    },
    {
      field: 'nextReminderDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'inquiryStatus'
    },
    {
      field: 'actions',
      headerName: 'Actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ index, row }) => {
        return index === 0 ? (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={MeetAndGreetComponentCode.InquiryInfoUpdate}>
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                title="Edit"
                disabled={
                  row?.id === inquiryResponseId ||
                  inquiryRequestDetails?.inquiryStatus ===
                    INQUIRY_CLOSED_STATUS ||
                  inquiryRequestDetails?.inquiryStatus ===
                    INQUIRY_DECLINED_STATUS
                }
                onClick={() => {
                  setInquiryResponseId(row?.id);
                  setInquiryResponseFormValues(row);
                }}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper
              componentCode={
                MeetAndGreetComponentCode.InquiryResponseEmailSend
              }>
              <button
                className="btn btn-warning shadow btn-xs sharp"
                title="Send Email"
                onClick={() => setIdForEmail(inquiryId)}>
                <i className="fas fa-envelope"></i>
              </button>
            </PermissionWrapper>
          </div>
        ) : (
          ''
        );
      }
    }
  ];
  //#endregion

  //#region Inquiry Response Mutations

  const handleFormReset = () => {
    reset();
    setInquiryResponseId(null);
    setFormValues(inquiryRequestDetails);
  };

  const {
    mutate: inquiryResponseMutation,
    isLoading: inquiryResponseMutationLoading
  } = useGreetingsUpdate({
    endpoint: '/api/Inquiry/GreetingBookingAndResponseUpdate',
    onSuccess: async () => {
      await refetchInquiryRequestDetails();
      handleFormReset();
      refetchAllInquiryRequestResponseHistory();
    }
  });

  const handleFormSubmit = ({ ...data }) => {
    data['inquiryRegistration'].id = inquiryRequestDetails?.id;
    data['inquiryResponse'].bookingId = inquiryRequestDetails?.id;

    inquiryResponseMutation(data);
  };

  //#endregion

  return (
    <div>
      <PageTitle
        isBack
        subMenus={['Inquiry Request Response']}
        activeMenu="Inquiry List"
        motherMenu="Inquiry & Bookings"
      />
      <PermissionWrapper
        componentCode={MeetAndGreetComponentCode.SearchInquiryInfo}>
        <InquiryRequestSearch
          bookingCodeQuery={inquiryRequestDetails?.requestCode}
          bookingDate={inquiryRequestDetails?.requestDate}
          handleBookingCodeChange={handleBookingCodeChange}
        />

        {!bookingIdQuery && !bookingCodeQuery ? (
          <div className="card alert alert-warning" role="alert">
            <p className="m-0">
              Provide <strong>Request ID</strong> to get booking info
            </p>
          </div>
        ) : inquiryRequestDetailsLoading ? (
          <div className="card alert alert-warning" role="alert">
            <CustomLoading fullscreen={false} />
          </div>
        ) : (
          <div>
            {!inquiryRequestDetails?.requestCode ? (
              <div className="card alert alert-danger" role="alert">
                <p className="m-0">
                  Booking with provided <strong>Request ID</strong> is not found
                </p>
              </div>
            ) : (
              <>
                <div className="card">
                  <div className="card-header">
                    <h4 className="card-title">Package Inquiry Info</h4>
                  </div>
                  <div className="card-body">
                    {inquiryRequestDetailsLoading ? (
                      <CustomLoading fullscreen={false} />
                    ) : (
                      <form onSubmit={handleSubmit(handleFormSubmit)}>
                        <SimpleFormBuilder
                          isSingleColumn
                          control={control}
                          formInputs={formInputs}
                          disableInputs={
                            inquiryRequestDetails?.inquiryStatus ===
                              INQUIRY_CLOSED_STATUS ||
                            inquiryRequestDetails?.inquiryStatus ===
                              INQUIRY_DECLINED_STATUS
                          }
                        />
                        <PermissionWrapper
                          componentCode={
                            MeetAndGreetComponentCode.InquiryInfoUpdate
                          }>
                          <SimpleFormActions
                            isSingleColumn
                            saveText="Save Response"
                            onFormReset={handleFormReset}
                            onUpdateReset={() =>
                              setInquiryResponseFormValues(inquiryResponse)
                            }
                            isUpdating={inquiryResponseId}
                            isLoading={inquiryResponseMutationLoading}
                            disableActions={
                              inquiryRequestDetails?.inquiryStatus ===
                                INQUIRY_CLOSED_STATUS ||
                              inquiryRequestDetails?.inquiryStatus ===
                                INQUIRY_DECLINED_STATUS
                            }
                          />
                        </PermissionWrapper>
                      </form>
                    )}
                  </div>
                </div>
                <div className="card">
                  <div className="card-header">
                    <h4 className="card-title">Inquiry History List</h4>
                  </div>
                  <div className="card-body">
                    <CustomTable
                      columns={tableColumns}
                      data={allInquiryRequestResponseHistory?.data}
                      tableLoading={allInquiryRequestResponseHistoryLoading}
                    />

                    <TablePagination
                      totalPages={allInquiryRequestResponseHistory?.totalPages}
                      totalRecords={
                        allInquiryRequestResponseHistory?.totalRecords
                      }
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {!!idForEmail && (
          <SendInquiryResponseEmail
            open={true}
            handleClose={() => setIdForEmail(false)}
            inquiryResponseId={idForEmail}
          />
        )}
      </PermissionWrapper>
    </div>
  );
};

export default GreetingsInquiryRequestResponse;
