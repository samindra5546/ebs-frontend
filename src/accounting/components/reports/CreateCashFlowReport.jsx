import { yupResolver } from "@hookform/resolvers/yup";
import React from "react";
import { Button, Col, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { useUserContext } from "../../../context/UserProvider";
import { dateFormatter } from "../../../utilities/dateFormatter";
import { CASH_FLOW_REPORT_PREVIEW_PATH } from "../../../utilities/pathName";
import { FORM_TEXTS } from "../../utils/formText";
import CashFlowReportValidationSchema from "../centralconfiguration/validation/cashFlowReportValidationSchema";
import CommonInputFields from "../common/CommonInputFields";

// form texts
const { PREVIEW, CLEAR } = FORM_TEXTS;

const CreateCashFlowReport = ({ fields }) => {
  const { userData } = useUserContext();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(CashFlowReportValidationSchema),
    defaultValues: {
      reportType: "BS",
      isIgnoreZero: true,
      isIgnorClosingYear: false,
      BranchId: userData?.branchId,
      BranchName: userData?.branchName,
      fromDate: new Date(),
      toDate: new Date(),
    },
  });

  const _handleSubmit = (data) => {
    const searchParams = new URLSearchParams({
      ...data,
      fromDate: dateFormatter(data?.fromDate),
      toDate: dateFormatter(data?.toDate),
    });
    console.log(searchParams);
    window.open(
      `/${CASH_FLOW_REPORT_PREVIEW_PATH}?${searchParams.toString()}`,
      "_blank",
    );
  };
  const getSelectedValue = (obj) => {
    setValue("BranchName", obj?.name);
  };

  // custom drop-down-label maker
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
  };

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields.map((item, index) => (
              <Col
                key={index}
                sm={
                  item?.name === "BranchSelection" || item?.name === "DateRange"
                    ? 12
                    : 6
                }
              >
                <fieldset
                  key={item?.index}
                  className="border border-2  rounded"
                  style={{ marginBottom: "2%", paddingLeft: "2%" }}
                >
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {item?.title}
                  </legend>

                  {item?.name === "BranchSelection" ? (
                    // Render content for 'BranchSelection'
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            fnCustomLabel={fnCustomLabel}
                            {...field}
                            getSelectedValue={getSelectedValue}
                          />
                        </div>
                      ))}
                    </div>
                  ) : item?.name === "DateRange" ? (
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                          />
                        </div>
                      ))}
                    </div>
                  ) : item?.name === "Others" ? (
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          <CommonInputFields
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div key={index}>
                      <CommonInputFields
                        errors={errors}
                        control={control}
                        type={item?.type}
                        name={item.name}
                        {...item}
                      />
                    </div>
                  )}
                </fieldset>
              </Col>
            ))}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button type="submit" variant="primary" className="mt-2">
              {PREVIEW}
            </Button>

            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                reset();
              }}
            >
              {CLEAR}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCashFlowReport;
