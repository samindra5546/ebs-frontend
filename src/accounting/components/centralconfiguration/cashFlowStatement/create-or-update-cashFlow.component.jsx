import { yupResolver } from "@hookform/resolvers/yup";
import { format } from "date-fns";
import React, { useState } from "react";

import { useForm } from "react-hook-form";

import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import { API } from "../../../api/endpoints";
import useGET from "../../../hooks/use-get.hook";
import usePost from "../../../hooks/use-post.hook";
import usePut from "../../../hooks/use-put.hook";
import { CRUD_ACTION_TYPE } from "../../../utils/crudActionTypes";
import { FORM_TEXTS } from "../../../utils/formText";
import formatDate from "../../../utils/formatDate";
import CommonInputFields from "../../common/CommonInputFields";
import CashFlowValidationSchema from "../validation/cashFlow-validation-schema";

export const CreateorUpdateCashFlow = ({
  title,
  refetch,
  editItem,
  closebtn,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(CashFlowValidationSchema),
    defaultValues: {
      dataStatusFlag: true,
    },
    values: {
      description: editItem?.description,
      cfsParOrder: editItem?.cfsParOrder,
      dataStatusFlag: editItem?.dataStatusFlag,
      setupDate: formatDate(editItem?.setupDate),
      id: editItem?.id,
    },
  });

  // Get Valid Transaction Date
  const validDate = API.GetValidTransactionDate;
  const {
    data: dateData,
    isSuccess: dataIsSuccess,
    isLoading: dateIsLoading,
    isError: dateIsError,
    error: dateError,
    refetch: dateGetRefetch,
  } = useGET(validDate);

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closebtn();
  };

  //post  Cash Flow Parent Details
  const AddCashFlowParentDetails = API.AddCashFlowParentDetails;
  const { mutate, isLoading } = usePost(AddCashFlowParentDetails, onSuccess);

  //update weekend
  const UpdateCashFlowParentDetails = API.UpdateCashFlowParentDetails;
  const { mutate: ParentDetailUpdate, isLoading: Isloading } = usePut(
    UpdateCashFlowParentDetails,
    onSuccess,
  );

  const onSubmit = (data) => {
    data.setupDate = dateData?.data?.lastOpenDate;

    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = editItem?.id;
      ParentDetailUpdate(data);
    }
  };

  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, "EEE");
    return !weekend.includes(abbreviatedDayName);
  };

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError,
  } = useGET(API.FinancialDateTransection);
  const [addbtn, setAddBtn] = useState(false);
  const handleAddBtn = () => {
    setAddBtn(true);
  };
  const handleCloseBtn = () => {
    setAddBtn(false);
    // setEditData({})
  };

  // clear form action
  const fnClear = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      setValue("description", editItem?.description);
      setValue("cfsParOrder", editItem?.cfsParOrder);
      setValue("dataStatusFlag", editItem?.dataStatusFlag);
      setValue("setupDate", formatDate(editItem?.setupDate));
    } else {
      reset();
      setValue("dataStatusFlag", true);
    }
  };

  // form texts
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  return (
    <div className="row">
      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            action="#"
            method="post"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="description"
                  >
                    Description
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      id="description"
                      name="description"
                      placeholder="Description"
                      {...register("description")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.description?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="setupDate"
                  >
                    Setup Date
                  </label>

                  <div className="col-lg-6">
                    {/* <input
                        type="date"
                        className="form-control"
                        placeholder="Setup Date"
                        {...register('setupDate')}
                        value={formatDate(dateData?.data?.lastOpenDate)}
                        readOnly // Add the readOnly attribute here

                      /> */}

                    <CommonInputFields
                      placeholder={"select date value"}
                      errors={errors}
                      type="date"
                      name="setupDate"
                      control={control}
                      // value={formatDate(dateData?.data?.lastOpenDate)}
                      minDate={
                        transectiondate?.data?.backdateTransAllowed
                          ? new Date()
                          : transectiondate?.data?.activeYearFromDate
                          ? new Date(transectiondate?.data?.activeYearFromDate)
                          : null
                      }
                      maxDate={
                        transectiondate?.data?.activeYearToDate
                          ? new Date(transectiondate?.data?.activeYearToDate)
                          : null
                      }
                      filterDate={(date) =>
                        transectiondate?.data?.weekendTransAllowed
                          ? isWeekend(
                              date,
                              transectiondate?.data?.weekends.split(","),
                            )
                          : true
                      }
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="cfsParOrder"
                  >
                    Order
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Order "
                      {...register("cfsParOrder")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.cfsParOrder?.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="accStatus"
                  >
                    Status
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6 d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      id="accStatus"
                      name="accStatus"
                      {...register("dataStatusFlag")}
                    />
                    <span> Active</span>
                  </div>
                </div>
              </div>

              <div className="d-flex  pt-3 gap-3">
                <button type="submit" className="btn btn-primary mt-2">
                  {title === CRUD_ACTION_TYPE.UPDATE ? UPDATE : SUBMIT}
                </button>
                <button
                  type="button"
                  className="btn btn-danger mt-2"
                  onClick={fnClear}
                >
                  {CLEAR}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
