import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import flightAPI from "../../helpers/flightAPI";
import mutationToaster from "../../helpers/mutationToaster";
import PageTitle from "../SharedLayouts/PageTitle";
import { notifyError } from "../SharedLayouts/Toaster";

const ChargeManagement = () => {
  //.........getting Type data.........//
  const { data: { data: feesType = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  let feesTypeData = feesType?.map((item = {}) => `${item?.id}`);

  // schema
  const charge_management_schema = yup
    .object({
      platformFeesType: yup
        .mixed()
        .oneOf(feesTypeData ?? [], "Fee Type is required")
        .required(),
      platformFees: yup
        .string()
        .test("isValue", "Value type is not selected", (value, context) => {
          return !!context.parent.platformFeesType;
        })
        .test(
          "greaterThanZero",
          "Min 1 digit, Max input value 99, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on type
            if (context.parent.platformFeesType === "P") {
              return (
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100 &&
                value.match(/^\d+(?:\.\d{1,2})?$/)
              );
            }
            return true;
          },
        )
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on type
            if (context.parent.platformFeesType === "F") {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        ),

      reissuePenalty: yup
        .string()
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        )
        .required("Re Issue Penalty is Required"),

      reissueServiceCharge: yup
        .string()
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        )
        .required("Re Issue Service Charge is Required"),

      refundPenalty: yup
        .string()
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        )
        .required("Refund Penalty is Required"),

      refundServiceCharge: yup
        .string()
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value) => {
            if (value) {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        )
        .required("Refund Service Charge is Required"),

      aitFeesType: yup
        .mixed()
        .oneOf(feesTypeData ?? [], "Fee Type is required")
        .required(),
      aitFees: yup
        .string()
        .test("isValue", "Value type is not selected", (value, context) => {
          return !!context.parent.aitFeesType;
        })
        .test(
          "greaterThanZero",
          "Min 1 digit, Max input value 99, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on type
            if (context.parent.aitFeesType === "P") {
              return (
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100 &&
                value.match(/^\d+(?:\.\d{1,2})?$/)
              );
            }
            return true;
          },
        )
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on type
            if (context.parent.aitFeesType === "F") {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        ),
    })
    .required();

  const {
    data: { data: chargeManagementData = {} } = {},
    refetch: dataRefetch,
  } = useQuery([`/api/ChargeManagement/GetCurrentItem`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      notifyError(error.response.data.message);
    },
  });

  // charge management create and update mutation
  const {
    mutate: chargeManagamentAddUpdateMutatae,
    isLoading: chargeManagementAddUpdateLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(
        flightAPI.post("/api/ChargeManagement/AddUpdate", payload),
      ),
    {
      onSuccess: () => {
        dataRefetch();
      },
    },
  );

  const setFormValues = (data) => {
    reset();
    setValue("platformFeesType", `${data.platformFeesType}`);
    setValue("platformFees", data.platformFees);
    setValue("reissuePenalty", `${data.reissuePenalty}`);
    setValue("reissueServiceCharge", `${data.reissueServiceCharge}`);
    setValue("refundPenalty", `${data.refundPenalty}`);
    setValue("refundServiceCharge", `${data.refundServiceCharge}`);
    setValue("aitFeesType", `${data.aitFeesType}`);
    setValue("aitFees", data.aitFees);
  };

  // submit form
  const onSubmit = (data) => {
    chargeManagamentAddUpdateMutatae(data);
  };

  // markup submit form
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(charge_management_schema),
  });

  return (
    <Fragment>
      <PageTitle activeMenu="Charge Management" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Charge Management</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-platformFeesType"
                        >
                          Platform Fee Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-platformFeesType"
                            name="val-platformFeesType"
                            defaultValue={""}
                            {...register("platformFeesType")}
                          >
                            {feesType?.map(({ id, name }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.platformFeesType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-platformFees"
                        >
                          Platform Fee
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            id="val-platformFees"
                            name="val-platformFees"
                            placeholder="Enter Platform Fee value"
                            {...register("platformFees")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.platformFees?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-reissuePenalty"
                        >
                          Re-issue Penalty Fee
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            id="val-reissuePenalty"
                            name="val-reissuePenalty"
                            placeholder="Enter Reissue Penalty"
                            {...register("reissuePenalty")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.reissuePenalty?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-reissueServiceCharge"
                        >
                          Re-issue Service Charge
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            id="val-reissueServiceCharge"
                            name="val-reissueServiceCharge"
                            placeholder="Enter Reissue Service Charge"
                            {...register("reissueServiceCharge")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.reissueServiceCharge?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-refundPenalty"
                        >
                          Refund Penalty Fee
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            id="val-refundPenalty"
                            name="val-refundPenalty"
                            placeholder="Enter Refund Penalty"
                            {...register("refundPenalty")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.refundPenalty?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-refundServiceCharge"
                        >
                          Refund Service Charge
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            id="val-refundServiceCharge"
                            name="val-refundServiceCharge"
                            placeholder="Enter Refund Service Charge"
                            {...register("refundServiceCharge")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.refundServiceCharge?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-aitFeesType"
                        >
                          AIT Fee Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-aitFeesType"
                            name="val-aitFeesType"
                            defaultValue={""}
                            {...register("aitFeesType")}
                          >
                            {feesType?.map(({ id, name }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.aitFeesType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-aitFees"
                        >
                          AIT Fee
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            id="val-aitFees"
                            name="val-aitFees"
                            placeholder="Enter AIT Fee value"
                            {...register("aitFees")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.aitFees?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={chargeManagementAddUpdateLoading}
                          >
                            {chargeManagementAddUpdateLoading
                              ? `Updating...`
                              : chargeManagementData?.id === undefined
                              ? "Add"
                              : "Update"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormValues(chargeManagementData);
                            }}
                            className="btn btn-danger"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ChargeManagement;
