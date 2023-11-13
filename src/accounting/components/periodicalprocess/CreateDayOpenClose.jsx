import { yupResolver } from "@hookform/resolvers/yup";
import React, { Fragment } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useForm } from "react-hook-form";
import { Button, Col, Row } from "react-bootstrap";
import CommonInputFields from "../common/CommonInputFields";
import DayOpenCloseSchema from "./validation/DayOpenSchema";
import { API } from "../../api/endpoints";

const CreateDayOpenClose = () => {
  const {
    handleSubmit,
    reset,
    control,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(DayOpenCloseSchema),
    // defaultValues: {
    //   openDate: new Date(),
    //   closeDate: new Date(),
    // },
  });

  const getSelectedValue = (obj)=>{
    if(!obj) return; 
    setValue("",)

  }

  const _handleSubmit = (data) => {
    console.log("SUBMIT Data : ", data);
  };
  return (
    <Fragment>
      <div className="card-body">
        <div className="form-validation">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              <Col>
                <fieldset
                  className="border  rounded"
                  style={{ marginBottom: "2%", paddingLeft: "2%" }}
                >
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {"Day Open / Closing"}
                  </legend>
                  <div className=" px-5 pt-3">
                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Branch "
                        errors={errors}
                        type="dropdown"
                        placeholder="Select Branch Name"
                        required="true"
                        name={"branchname"}
                        control={control}
                        asyncOptionsUrl={
                          API.Branchdropdownyear + "?isActive=true "
                        }
                        dataLabel="name"
                        dataValue="id"
                        // {...field}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Day To Be Open "
                        errors={errors}
                        type="date"
                        placeholder="Open Date"
                        required="true"
                        name={"openDate"}
                        control={control}
                        disabled="true"
                        // {...field}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Day To Close"
                        errors={errors}
                        type="date"
                        placeholder="Close Date"
                        required="true"
                        name={"closeDate"}
                        control={control}
                        disabled="true"
                        // {...field}
                      />
                    </div>
                  </div>
                </fieldset>
              </Col>
            </Row>
            <div className="d-flex align-items-center justify-content-center pt-1 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                Submit
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                // onClick={() => {
                //   reset({
                //     accountNo: "",
                //     transNo: "",
                //   });
                // }}
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>
    </Fragment>
  );
};

export default CreateDayOpenClose;
