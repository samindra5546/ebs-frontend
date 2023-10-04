import { yupResolver } from "@hookform/resolvers/yup";
import React from "react";
import { Button, Col, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import TrailBalanceReportSchema from "../centralconfiguration/validation/trailbalancevalidationschema";
import CommonInputFields from "../common/CommonInputFields";
const CreateTrailbalanceReport = ({ fields }) => {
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
    resolver: yupResolver(TrailBalanceReportSchema),

    defaultValues: {
      dateFilter: 0,
      accType: 0,
      reportType: 1,
      isIgnoreZero: true,
      // fromDate: new Date(),
      // toDate: new Date(),
    },
  });
  const _handleSubmit = (data) => {
    const searchParams = new URLSearchParams(data);
    console.log(data, "datas");
    // window.open(
    //   `/trailBalancePreciew`,

    //   "_blank",
    // );

    window.open(`/trailBalancePreciew?${searchParams.toString()}`, "_blank");
  };
  const getSelectedValue = (obj) => {
    setValue("BranchName", obj?.name);
  };

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields.map((item, index) => (
              <Col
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
                  <legend className="float-none w-auto">{item?.title}</legend>
                  <div key={index}>
                    <CommonInputFields
                      errors={errors}
                      control={control}
                      type={item?.type}
                      name={item.name}
                      {...item}
                    />
                  </div>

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
                    ""
                  )}
                </fieldset>
              </Col>
            ))}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button type="submit" variant="primary" className="mt-2">
              Preview
            </Button>

            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                reset();
              }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTrailbalanceReport;
