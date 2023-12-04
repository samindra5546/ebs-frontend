import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../flight/components/Common/FormComponents/TextAreaInputController';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import useInsuranceUpdate from '../../hooks/useInsuranceUpdate';

const InsuranceInquiryRequestResponse = () => {
  const { page, size } = useUrlPagination();
  const { inquiryId } = useParams();

  //#region Inquiry Response Forms
  const inquiryResponseSchema = yup
    .object({
      destinationCountryId: yup
        .number('Destination country is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Destination country must be a whole number')
        .required('Destination country is required'),
      journeyDate: yup.date().required('Journey date is required'),
      returnDate: yup.date().required('Return date is required'),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .required('Number of travellers is required'),
      inquiryResponseAddDto: yup
        .object({
          inquiryStatuses: yup
            .number('Status is required')
            .required('Status is required')
            .transform((p, o) => (o === '' ? null : p)),
          responseMessage: yup
            .string()
            .trim()
            .required('Response message is required')
            .max(200, 'Response message should be less than 200 characters'),
          nextReminderDate: yup
            .date()
            .required('Next reminder date is required')
        })
        .required()
    })
    .required();

  const { control, handleSubmit, setValue, reset } = useValidatedForm(
    inquiryResponseSchema
  );

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/Inquiry/DropdownForInquiryResponseStatus'
  ]);

  const formInputs = [
    {
      name: 'requestId',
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
      name: 'email',
      label: 'Customer Email',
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
      name: 'destinationCountryId',
      label: 'Destination Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'journeyDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'returnDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'numberOfTravelers',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'inquiryResponseAddDto.nextReminderDate',
      label: 'Next Reminder Date',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'inquiryResponseAddDto.inquiryStatuses',
      label: 'Inquiry Status',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: inquiryResponseStatus
      }
    },
    {
      name: 'inquiryResponseAddDto.responseMessage',
      label: 'Response Message',
      required: true,
      controller: TextAreaInputController
    }
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      if (data[el.name]) {
        setValue(el.name, data[el.name]);
      }
    });
  };
  //#endregion

  //#region Insurance Inquiry Request Response Queries
  const {
    data: { data: inquiryRequestDetails = {} } = {},
    isLoading: inquiryRequestDetailsLoading,
    refetch: refetchInquiryRequestDetails
  } = useQuery(
    [
      `/api/Inquiry/GetInsuranceBookingInfoForInquiryResponse?InsuranceBookingId=${inquiryId}`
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
    `/api/Inquiry/GetInsuranceBookingInquiryResponseList?InsuranceBookingId=${inquiryId}&PageNumber=${page}&PageSize=${size}`
  ]);

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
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
      field: 'inqueryStatus'
    },
    {
      field: 'action',
      headerName: 'Actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ index }) => {
        return index === 0 ? (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Edit">
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-warning shadow btn-xs sharp"
              title="Send Email">
              <i className="fas fa-envelope"></i>
            </button>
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
    setFormValues(inquiryRequestDetails);
  };

  const {
    mutate: inquiryResponseMutation,
    isLoading: inquiryResponseMutationLoading
  } = useInsuranceUpdate({
    endpoint: '/api/Inquiry/InsuranceBookingAndResponseUpdate',
    onSuccess: async () => {
      await refetchInquiryRequestDetails();
      handleFormReset();
      refetchAllInquiryRequestResponseHistory();
    }
  });

  const handleFormSubmit = (data) => {
    data['id'] = inquiryRequestDetails?.insuranceBookingId;
    data['inquiryResponseAddDto'].bookingId =
      inquiryRequestDetails?.insuranceBookingId;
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
              />

              <SimpleFormActions
                isSingleColumn
                onFormReset={handleFormReset}
                isLoading={inquiryResponseMutationLoading}
              />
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
            totalRecords={allInquiryRequestResponseHistory?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryRequestResponse;
