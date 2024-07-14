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
import { saveConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { validateDate } from '../../../../utilities/validationUtils';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';

const PaymentReceivedDetails = ({
  serviceId = '',
  bookingOrRequestID = '',
  minPaymentDate = null,
  refetch = () => {}
}) => {
  //.........getting payment Method Data.........//
  const { data: { data: paymentMethodData = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);
  //.........getting chart Of Account Id Data.........//
  const { data: { data: chartOfAccountIdData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForVoucherParticulars'
  ]);

  // schema
  const schema = yup.object().shape({
    paymentMethodId: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.'),
    chartOfAccountId: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.'),
    paymentAmount: yup
      .string()
      .required('The field cannot be left blank.')
      .matches(
        /^\d{1,16}(?:\.\d{0,2})?$/,
        'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
      ),

    paymentDate: validateDate().required('The field cannot be left blank.'),
    transactionReferenceNumber: yup
      .string()
      .required('Transaction reference number is required')
      .max(20, 'The field cannot be more than 20 characters.'),
    remarks: yup
      .string()
      .max(200, 'The field cannot be more than 200 characters.'),
    attachmentUrl: yup.mixed().required('Attachment is required.')
  });

  // Hook Form Initalize
  const {
    control,
    handleSubmit,
    reset: resetForm
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const {
    mutate: paymentReceivedDetailsMutate,
    isLoading: paymentReceivedDetailsLoading
  } = useAdminPanelCreate({
    endpoint: '/api/PaymentReceive/PaymentReceiveAdd',
    isMultiPart: true,
    onSuccess: () => {
      resetForm();
      refetch();
    }
  });

  const handleFormSubmit = async (data) => {
    const { isConfirmed = false } = await saveConfirmation();
    if (!isConfirmed) return;

    data.serviceId = serviceId;
    data.bookingOrRequestID = bookingOrRequestID;
    paymentReceivedDetailsMutate(data);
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
        defaultValue: new Date(),
        max: new Date(),
        min: minPaymentDate
      }
    },
    {
      name: 'paymentAmount',
      label: 'Receive Amount',
      required: true
    },
    {
      name: 'transactionReferenceNumber',
      required: true,
      label: 'TXN Reference'
    },

    {
      name: 'attachmentUrl',
      required: true,
      label: 'Attachment',
      controller: FilePickerController
    },

    {
      name: 'remarks',
      label: 'Remarks'
    }
  ];

  const additionalInputFields = [
    {
      name: 'chartOfAccountId',
      label: 'Recon GL',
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
        <form
          className="form-group row"
          onSubmit={handleSubmit(handleFormSubmit)}>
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
            {additionalInputFields.map(
              ({
                name = '',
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
            onFormReset={() => resetForm()}
          />
        </form>
      </div>
    </div>
  );
};

export default PaymentReceivedDetails;
