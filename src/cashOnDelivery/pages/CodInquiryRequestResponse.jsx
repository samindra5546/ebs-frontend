import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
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
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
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
import useCodUpdate from '../hooks/useCodUpdate';

const INQUIRY_DECLINED_STATUS = 5;
const INQUIRY_CLOSED_STATUS = 4;

const CodInquiryRequestResponse = () => {
  const [idForEmail, setIdForEmail] = useState(false);
  const { page, size } = useUrlPagination();
  const { inquiryId = 0 } = useParams();
  const [requestIdQuery, setRequestIdQuery] = useState(inquiryId);
  const [requestCodeQuery, setRequestCodeQuery] = useState('');
  const [responseForUpdate, setResponseForUpdate] = useState(null);

  const handleRequestCodeChange = (code = '') => {
    setRequestCodeQuery(code);
    setRequestIdQuery(0);
  };

  //#region Inquiry Response Forms
  const inquiryResponseSchema = yup
    .object()
    .shape({
      flightType: yup
        .number()
        .typeError('Flight type is required')
        .required('Flight type is required'),
      cabinClassId: yup
        .number()
        .typeError('Cabin class is required')
        .required('Cabin class is required'),
      originAirportCode: yup
        .string()
        .required('From airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.destinationAirportCode !== value;
          }
        ),
      destinationAirportCode: yup
        .string()
        .required('To airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.originAirportCode !== value;
          }
        ),
      journeyDate: validateDate().required('Journey date is required'),
      returnDate: validateDate(),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .required('Number of travellers is required'),
      cashOnDeliveryInquiryResponses: yup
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
              value[0] !== INQUIRY_CLOSED_STATUS
                ? validateDate()
                    .required('Next reminder date is required')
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

  const { control, handleSubmit, setValue, reset, watch } = useForm({
    resolver: yupResolver(inquiryResponseSchema),
    mode: 'all',
    defaultValues: { cashOnDeliveryInquiryResponses: { id: 0 } }
  });

  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/CashOnDeliveryInquiry/GetDropdownForInquiryResponseStatus'
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetDropdownForAirportsWithCode'
  ]);

  const { data: { data: cabinClassOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const { data: { data: flightTypeOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  const formInputs = [
    {
      name: 'requestCode',
      label: 'Inquiry Id',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'requestDate',
      label: 'Inquiry Date',
      controller: DatePickerController,
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'customerName',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'phone',
      label: 'Customer Phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode',
        readOnly: true
      }
    },
    {
      name: 'email',
      label: 'Customer Email',
      required: true,
      inputProps: {
        type: 'email',
        readOnly: true
      }
    },
    {
      name: 'deliveryAddress',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'flightType',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: flightTypeOptions
      }
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: cabinClassOptions
      }
    },
    {
      name: 'originAirportCode',
      label: 'From',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'To',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'journeyDate',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        min: new Date()
      }
    },
    {
      name: 'returnDate',
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        min: new Date()
      }
    },
    {
      name: 'numberOfTravelers',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'cashOnDeliveryInquiryResponses.nextReminderDate',
      label: 'Next Reminder Date',
      required:
        watch('cashOnDeliveryInquiryResponses.inquiryStatus') !==
        `${INQUIRY_CLOSED_STATUS}`,
      controller: DatePickerController,
      inputProps: {
        min: new Date(),
        max: watch('returnDate'),
        readOnly:
          watch('cashOnDeliveryInquiryResponses.inquiryStatus') ===
          `${INQUIRY_CLOSED_STATUS}`
      }
    },
    {
      name: 'cashOnDeliveryInquiryResponses.inquiryStatus',
      label: 'Inquiry Status',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: inquiryResponseStatus
      }
    },
    {
      name: 'cashOnDeliveryInquiryResponses.responseMessage',
      label: 'Response Message',
      required: true,
      controller: TextAreaInputController
    }
  ];

  const inquiryStatus = watch('cashOnDeliveryInquiryResponses.inquiryStatus');
  useEffect(() => {
    if (inquiryStatus === `${INQUIRY_CLOSED_STATUS}`) {
      setValue('cashOnDeliveryInquiryResponses.nextReminderDate', null);
      return;
    }
  }, [inquiryStatus]);

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      if (data[el.name]) {
        setValue(el.name, data[el.name]);
      }
    });
  };

  const setInquiryResponseFormValues = (data) => {
    setValue('cashOnDeliveryInquiryResponses.id', data?.id);
    setValue(
      'cashOnDeliveryInquiryResponses.inquiryStatus',
      data?.inquiryStatus
    );
    setValue(
      'cashOnDeliveryInquiryResponses.responseMessage',
      data?.responseMessage
    );
    setValue(
      'cashOnDeliveryInquiryResponses.nextReminderDate',
      data?.nextReminderDate
    );

    window.scrollTo({
      behavior: 'smooth',
      top: 800
    });
  };
  //#endregion

  //#region Cod Inquiry Request Response Queries
  const {
    data: { data: inquiryRequestDetails = {} } = {},
    isLoading: inquiryRequestDetailsLoading,
    refetch: refetchInquiryRequestDetails
  } = useQuery(
    [
      `/api/CashOnDeliveryInquiry/GetInquiryRegistrationById?RequestId=${requestIdQuery}&RequestCode=${requestCodeQuery}`,
      requestIdQuery,
      requestCodeQuery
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
    `/api/CashOnDeliveryInquiry/GetInquiryResponseList?RequestId=${inquiryId}&RequestCode=${requestCodeQuery}&PageNumber=${page}&PageSize=${size}`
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
      field: 'inquiryStatusName',
      headerName: 'Inquiry Status'
    },
    {
      field: 'actions',
      headerName: 'Actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ index, row }) => {
        return index === 0 ? (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                title="Edit"
                disabled={
                  row?.id === responseForUpdate?.id ||
                  inquiryRequestDetails?.inquiryStatus ===
                    INQUIRY_CLOSED_STATUS ||
                  inquiryRequestDetails?.inquiryStatus ===
                    INQUIRY_DECLINED_STATUS
                }
                onClick={() => {
                  setResponseForUpdate(row);
                  setInquiryResponseFormValues(row);
                }}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper componentCode={FlightComponentCode?.SendEmail}>
              <button
                className="btn btn-warning shadow btn-xs sharp"
                title="Send Email"
                onClick={() => setIdForEmail(row?.id)}>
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
    setResponseForUpdate(null);
    setFormValues(inquiryRequestDetails);
  };

  const {
    mutate: inquiryResponseMutation,
    isLoading: inquiryResponseMutationLoading
  } = useCodUpdate({
    endpoint: '/api/CashOnDeliveryInquiry/InquiryRegistrationAndResponseUpdate',
    onSuccess: async () => {
      await refetchInquiryRequestDetails();
      handleFormReset();
      refetchAllInquiryRequestResponseHistory();
    }
  });

  const handleFormSubmit = (data) => {
    data['id'] = inquiryRequestDetails?.id;
    data['cashOnDeliveryInquiryResponses'].cashonDeliveryInquiryId =
      inquiryRequestDetails?.id;

    inquiryResponseMutation(data);
  };

  //#endregion

  return (
    <div>
      <PageTitle
        isBack
        subMenus={['Inquiry Request Response']}
        activeMenu="Inquiry List"
        motherMenu="Cash on Delivery"
      />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <InquiryRequestSearch
          bookingCodeQuery={inquiryRequestDetails?.requestCode}
          bookingDate={inquiryRequestDetails?.requestDate}
          handleBookingCodeChange={handleRequestCodeChange}
        />
      </PermissionWrapper>

      {!requestIdQuery && !requestCodeQuery ? (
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
              <PermissionWrapper componentCode={FlightComponentCode?.Update}>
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

                        <SimpleFormActions
                          isSingleColumn
                          saveText="Save Response"
                          onFormReset={handleFormReset}
                          onUpdateReset={() =>
                            setInquiryResponseFormValues(responseForUpdate)
                          }
                          isUpdating={responseForUpdate?.id}
                          isLoading={inquiryResponseMutationLoading}
                          disableActions={
                            inquiryRequestDetails?.inquiryStatus ===
                              INQUIRY_CLOSED_STATUS ||
                            inquiryRequestDetails?.inquiryStatus ===
                              INQUIRY_DECLINED_STATUS
                          }
                        />
                      </form>
                    )}
                  </div>
                </div>
              </PermissionWrapper>

              <PermissionWrapper componentCode={FlightComponentCode?.View}>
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
              </PermissionWrapper>
            </>
          )}
        </div>
      )}

      {!!idForEmail && (
        <PermissionWrapper componentCode={FlightComponentCode?.SendEmail}>
          <SendInquiryResponseEmail
            open={true}
            handleClose={() => setIdForEmail(false)}
            inquiryResponseId={idForEmail}
          />
        </PermissionWrapper>
      )}
    </div>
  );
};

export default CodInquiryRequestResponse;
