import React from 'react';
import FormInputLabel from '../../../../flight/components/Common/FormComponents/FormInputLabel';
import TextInputController from '../../../../flight/components/Common/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const PaymentDetails = ({ control }) => {
  const formInputs = [
    {
      name: 'totalSupplierCost'
    },
    {
      name: 'totalSellingPrice'
    },
    {
      name: 'discountInAmount'
    },
    {
      name: 'netInvoicedAmount'
    }
  ];
  return (
    <div>
      <h4>Payment Details</h4>
      <div className="border-bottom">
        {formInputs.map(
          ({
            name = '',
            label = '',
            required = false,
            controller: InputController = TextInputController,
            inputProps = {}
          }) => (
            <div className="form-group mb-3 row justify-content-end" key={name}>
              <div className="col-lg-3">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
              </div>
              <div className="col-lg-3">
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

      <div>
        <div className="form-group my-2 row justify-content-end">
          <div className="col-lg-3">
            <FormInputLabel label="Total Paid Amount" />
          </div>
          <div className="col-lg-3">
            <input
              type="text"
              readOnly
              className="form-control-plaintext"
              value={'0.0'}
            />
          </div>
        </div>
        <div className="form-group my-2 row justify-content-end">
          <div className="col-lg-3">
            <FormInputLabel label="Total Due Amount" />
          </div>
          <div className="col-lg-3">
            <input
              type="text"
              readOnly
              className="form-control-plaintext"
              value={'0.0'}
            />
          </div>
        </div>
        <div className="form-group my-2 row justify-content-end">
          <div className="col-lg-3">
            <FormInputLabel label="Gross Amount" />
          </div>
          <div className="col-lg-3">
            <input
              type="text"
              readOnly
              className="form-control-plaintext"
              value={'0.0'}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;
