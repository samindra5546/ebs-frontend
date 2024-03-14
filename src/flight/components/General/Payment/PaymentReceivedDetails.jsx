import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilePickerController from '../../../../common/components/FormComponents/FilePickerController';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { getCurrentDate } from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { validateDate } from '../../../../utilities/validationUtils';
import { saveConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';

const PaymentReceivedDetails = ({
  serviceId = '',
  bookingOrRequestID = '',
  refetch
}) => {
  const {
    mutate: paymentReceivedDetailsMutate,
    isLoading: paymentReceivedDetailsLoading
  } = useFlightCreate({
    endpoint: '/api/PaymentReceive/PaymentReceiveAdd',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
    }
  });
  //.........getting payment Method Data.........//
  const { data: { data: paymentMethodData = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);
  //.........getting chart Of Account Id Data.........//
  const { data: { data: chartOfAccountIdData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForVoucherParticulars'
  ]);
  const paymentMethodIds = paymentMethodData?.map((item) => `${item.id}`);
  const chartOfAccountIds = chartOfAccountIdData?.map((item) => item.id);

  // schema
  const schema = yup.object().shape({
    paymentMethodId: yup
      .mixed()
      .oneOf(paymentMethodIds, 'Choose one payment method')
      .required('This is required'),
    chartOfAccountId: yup
      .mixed()
      .oneOf(chartOfAccountIds, 'Choose one chart of account')
      .required('This is required'),
    paymentAmount: yup
      .string()
      .required('The field cannot be left blank.')
      .matches(
        /^(?=.*\d)\d{1,16}(?:\.\d{1,2})?$/,
        'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
      ),
    paymentDate: validateDate().required('This is required')
  });

  // Hook Form Initalize
  const { control, handleSubmit, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(schema)
  });

  const onSubmit = (data) => {
    saveConfirmation().then((result) => {
      if (result.isConfirmed) {
        paymentReceivedDetailsMutate({
          ...data,
          serviceId,
          bookingOrRequestID
        });
      }
    });
  };

  const inputFields = [
    {
      name: 'paymentMethodId',
      label: 'Payment Mode',
      controller: SelectInputController,
      required: true,
      inputProps: {
        options: paymentMethodData
      }
    },
    {
      name: 'paymentDate',
      label: 'Payment Date',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        max: getCurrentDate()
      }
    },
    {
      name: 'paymentAmount',
      label: 'Receive Amount',
      required: true
    },
    {
      name: 'transactionReferenceNumber',
      label: 'TXN Reference'
    },

    {
      name: 'remarks',
      label: 'Remarks'
    },

    {
      name: 'attachmentUrl',
      label: 'Attachment',
      controller: FilePickerController
    }
  ];

  const formInputs2 = [
    {
      name: 'chartOfAccountId',
      label: 'Chart of accounts',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: chartOfAccountIdData
      }
    }
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4>Payment Details</h4>
      </div>
      <div className="card-body ">
        <form className="form-group row" onSubmit={handleSubmit(onSubmit)}>
          <div className="col-xl-6">
            {/* Form  */}
            {inputFields.map(
              ({
                name = ' ',
                label = '',
                controller: InputController = TextInputController,
                inputProps = {},
                required = false
              }) => (
                <div className={`col-xl-12 form-group mb-3 row`} key={name}>
                  <div className="col-xl-4">
                    <FormInputLabel
                      label={label || convertToTitleCase(name)}
                      inputName={name}
                      required={required}
                    />
                  </div>
                  <div className="col-xl-8">
                    <InputController
                      control={control}
                      name={name}
                      {...inputProps}
                    />
                  </div>
                </div>
              )
            )}
          </div>
          <div className="col-xl-6">
            {/* Form  */}
            {formInputs2.map(
              ({
                name = ' ',
                label = '',
                controller: InputController = TextInputController,
                inputProps = {},
                required = false
              }) => (
                <div className={`col-xl-12 form-group mb-3 row`} key={name}>
                  <div className="col-xl-4">
                    <FormInputLabel
                      label={label || convertToTitleCase(name)}
                      inputName={name}
                      required={required}
                    />
                  </div>
                  <div className="col-xl-8">
                    <InputController
                      control={control}
                      name={name}
                      {...inputProps}
                    />
                  </div>
                </div>
              )
            )}
          </div>

          <SimpleFormActions
            isLoading={paymentReceivedDetailsLoading}
            onFormReset={() => reset()}
          />
        </form>
      </div>
    </div>
  );
};

export default PaymentReceivedDetails;

