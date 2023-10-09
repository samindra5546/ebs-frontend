import { yupResolver } from "@hookform/resolvers/yup";
import React, { useState } from "react";
import { Button, Col, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { BiSearch } from "react-icons/bi";
import { API } from "../../api/endpoints";
import TransactionReportSchema from "../centralconfiguration/validation/transactionreport-validation-schema";
import CommonInputFields from "../common/CommonInputFields";

const CreateTransactionReport = ({ fields }) => {
  const [showModal, setShowModal] = useState(false);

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
    resolver: yupResolver(TransactionReportSchema),
    defaultValues: {
      postingStatus: "pv",
      postingType: "",
    },
  });

  const _handleSubmit = (data) => {
    console.log(data, "datas");
  };

  const getSelectedValueParentGlName = (obj) => {
    console.log(obj);
    // setValue("accTypeId", obj?.accTypeId);
    // setValue("accCurrCode", obj?.currencyCode);
    // setValue("currencyInformationId", obj?.currencyInformationId);
    // setValue("chartOfParentAccountId", obj?.id);
    // setValue("accParentName", obj?.accName);
    // obj?.accLevel && setValue("accLevel", parseInt(obj?.accLevel) + 1);
  };
  return (
    <div>
      <div className="card-body">
        <div className="form-validation ">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((item, index) => (
                <Col
                  key={index}
                  sm={
                    item?.name === "TXNBase" || item?.name === "DateFilter"
                      ? 12
                      : 6
                  }
                >
                  <fieldset
                    key={item?.index}
                    className="border rounded"
                    style={{ marginBottom: "2%", paddingLeft: "2%" }}
                  >
                    <legend className="float-none w-auto">{item?.title}</legend>

                    {item?.name === "TXNBase" ? (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={index} className="col-md-4">
                            <div className="position-relative">
                              <CommonInputFields
                                label={field?.label}
                                errors={errors}
                                type={field?.type}
                                name={field?.name}
                                control={control}
                                {...field}
                                {...(field?.name === "accountId" && {
                                  asyncOptionsUrl: API.GlCode + `?glCode=`,
                                  getSelectedValue:
                                    getSelectedValueParentGlName,
                                })}
                              />
                            </div>
                            {field?.name === "accountId" && (
                              <Button
                                className="position-absolute top-0 p-2"
                                variant="outline-primary"
                                style={{ right: 0 }}
                              >
                                <BiSearch
                                  size={25}
                                  onClick={() => {
                                    setShowModal(true);
                                  }}
                                />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : item?.name === "DateFilter" ? (
                      <div className="row">
                        <div className="d-flex justify-content-center gap-5 items-center mb-1">
                          {item?.radiogroup && (
                            <>
                              <CommonInputFields
                                errors={errors}
                                type={item?.radiogroup?.type}
                                name={item?.radiogroup?.name}
                                control={control}
                                {...item?.radiogroup}
                              />
                            </>
                          )}
                        </div>

                        {item?.options?.map((field) => (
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
                preview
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
    </div>
  );
};

export default CreateTransactionReport;
