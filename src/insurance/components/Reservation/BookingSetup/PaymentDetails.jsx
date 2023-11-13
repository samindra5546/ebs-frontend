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
      <div className="d-flex justify-content-end ">
        {/* <div className=""></div> */}
        <div className="">
          {formInputs.map(
            ({
              name = "",
              label = "",
              required = false,
              controller: InputController = TextInputController,
              inputProps = {},
            }) => (
              <div
                className="col-xl-12
                 form-group mb-3 row"
                key={name}
              >
                <div className="col-lg-6">
                  <FormInputLabel
                    label={label || convertToTitleCase(name)}
                    inputName={name}
                    required={required}
                  />
                </div>
                <div className="col-lg-6">
                  <InputController
                    control={control}
                    name={name}
                    {...inputProps}
                  />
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


