import { yupResolver } from "@hookform/resolvers/yup";
import React, { Fragment, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useForm } from "react-hook-form";
import { Button, Col, Row } from "react-bootstrap";
import CommonInputFields from "../common/CommonInputFields";
import DayOpenCloseSchema from "./validation/DayOpenSchema";
import { API } from "../../api/endpoints";
import useGET from "../../hooks/use-get.hook";
import { useEffect } from "react";
import { notifySuccess } from "../../../flight/components/SharedLayouts/Toaster";
import usePost from "../../hooks/use-post.hook";
import { formatDatewithMonth } from "../../../utilities/dateFormatter";
import formatDate from "../../utils/formatDate";

const CreateDayOpenClose = () => {
  const [id, setId] = useState();
  const [payload,setPayload] = useState();
  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(DayOpenCloseSchema),
  });

  const { data: getOpenData } = useGET(
    API.GetDayOpenClose + (id ? `branchId=${id}` : ""),
  ); // Only add branchId if id is not null
  
  
  const getSelectedValue = (obj) => {
    if (!obj) return;
    setId(obj?.id);
  };

  console.log(getOpenData);
 
  useEffect(() => {
    if (id) {
      setValue("closeDate",getOpenData?.data?.dateToClose);
      setValue("openDate",getOpenData?.data?.dateToBeOpen);
    }
  }, [id, getOpenData]);

  const onSuccess = (message)=>{
    notifySuccess(message); 
  }

  const apiEndpoint = API.PostDayOpenClose + payload;
  const {mutate:submitDayOpenClose} = usePost(apiEndpoint,onSuccess);

  const _handleSubmit = (data) => {
    setPayload(
      `branchId${data?.branchId}
      &dayTobeClosed${formatDate(data?.closeDate)}
      `);
    console.log("====>",payload)
    submitDayOpenClose();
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
                  <div className="  pt-3">
                    <div className="col-lg-6">
                      <CommonInputFields
                        label="Branch "
                        errors={errors}
                        type="dropdown"
                        placeholder="Select Branch Name"
                        required="true"
                        name="branchId"
                        control={control}
                        asyncOptionsUrl={
                          API.Branchdropdownyear + "?isActive=true "
                        }
                        dataLabel="name"
                        dataValue="id"
                        getSelectedValue={getSelectedValue}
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
                        name="closeDate"
                        control={control}
                        disabled="true"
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
                  </div>
                </fieldset>
              </Col>
            </Row>
            <div className="d-flex align-items-center justify-content-center pt-1 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                Confirm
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
