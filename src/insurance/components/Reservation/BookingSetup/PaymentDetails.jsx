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
        <div>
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

          <hr />

          <div className="mb-2 row">
            <label
              htmlFor="totalPaidAmount"
              className="col-sm-6 col-form-label"
            >
              Total Paid Amount
            </label>
            <div className="col-sm-6">
              <input
                type="text"
                readOnly
                className="form-control-plaintext mt-1"
                id="totalPaidAmount"
                value={"0.0"}
              />
            </div>
          </div>
          <div className="mb-2 row">
            <label htmlFor="totalDueAmount" className="col-sm-6 col-form-label">
              Total Due Amount
            </label>
            <div className="col-sm-6">
              <input
                type="text"
                readOnly
                className="form-control-plaintext mt-1"
                id="totalDueAmount"
                value={"2,23,32,333"}
              />
            </div>
          </div>
          <div className="mb-2 row">
            <label htmlFor="grossAmount" className="col-sm-6 col-form-label">
              Gross Amount
            </label>
            <div className="col-sm-6">
              <input
                type="text"
                readOnly
                className="form-control-plaintext mt-1"
                id="grossAmount"
                value={"3,44,645"}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;

