import React from "react";
import FormInputLabel from "../../../../flight/components/Common/FormComponents/FormInputLabel";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import TextInputController from "../../../../flight/components/Common/FormComponents/TextInputController";

const PaymentDetails = ({ control }) => {
  const formInputs = [
    {
      name: "totalSupplierCost",
    },
    {
      name: "totalSellingPrice",
    },
    {
      name: "discountInAmount",
    },
    {
      name: "netInvoicedAmount",
    },
  ];
  return (
    <div>
      <h4>Payment Details</h4>
      <div className="row">
        <div className="col-lg-8"></div>
        <div className="col-lg-4">
          {formInputs.map(
            ({
              name = "",
              label = "",
              required = false,
              controller: InputController = TextInputController,
              inputProps = {},
            }) => (
              <div key={name}>
                <div className="mb-3 row">
                  <FormInputLabel
                    label={label || convertToTitleCase(name)}
                    inputName={name}
                    required={required}
                  />
                  <div className="col-sm-7">
                    <InputController
                      control={control}
                      name={name}
                      {...inputProps}
                    />
                  </div>
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;

