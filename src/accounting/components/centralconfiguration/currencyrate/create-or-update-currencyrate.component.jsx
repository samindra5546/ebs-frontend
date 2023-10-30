import { yupResolver } from "@hookform/resolvers/yup";
import React, { useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { useForm } from "react-hook-form";

import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import { API } from "../../../api/endpoints";
import useGET from "../../../hooks/use-get.hook";
import usePost from "../../../hooks/use-post.hook";
import { CRUD_ACTION_TYPE } from "../../../utils/crudActionTypes";
import { FORM_TEXTS } from "../../../utils/formText";
import CurrencyRateValidationSchema from "../validation/currencyrate-validation-schema";

export const CreateorUpdateCurrencyRate = ({ closebtn, title, refetch }) => {
  const [currency, setCurrency] = useState("");
  // Get fetch dropdownyear
  const currencydropdownyear = API.currencydropdownyear;
  const { data, isLoading: IsLoading } = useGET(currencydropdownyear);

  // Get fetch currencyDate
  const validDateCurrencyRate = API.validDateCurrencyRate;
  const { data: currencyDate } = useGET(validDateCurrencyRate);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(CurrencyRateValidationSchema),
    values: {
      currencyInformationId: data?.data[0].id,
    },
  });

  const { SUBMIT, UPDATE, CLEAR } = FORM_TEXTS;

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closebtn();
  };

  //post CurrencyRate
  const AddCurrencyRate = API.AddCurrencyRate;
  const { mutate, isLoading } = usePost(AddCurrencyRate, onSuccess);

  const curencydefaultname = data?.data[0]?.name;
  const onSubmit = (data) => {
    data.currencyCode = currency ? currency : curencydefaultname;
    mutate(data);
  };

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
            <div className="row px-5 d-flex align-items-center justify-content-center">
              <div className="col-xl-6">
                <div className="form-group mb-3 row ">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencyInformationId"
                  >
                    Currency Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <select
                      {...register("currencyInformationId")}
                      className="form-control ps-3"
                      style={{ paddingBottom: "5px", paddingTop: "0px" }}
                      name="currencyInformationId"
                      onChange={(e) => {
                        const selectedName =
                          e.target.options[e.target.selectedIndex].text;
                        setCurrency(selectedName);
                      }}
                    >
                      {data?.data?.map((item, index) => (
                        <option key={index} value={item.id}>
                          {item?.code}
                        </option>
                      ))}
                    </select>
                    {errors.currencyInformationId && (
                      <p className="text-danger m-0">
                        Please Select Currency Code
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtBuy"
                  >
                    Buy Rate
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="number"
                      className="form-control"
                      id="val-rateAtBuy"
                      name="val-rateAtBuy"
                      placeholder="Enter Buy Rate"
                      {...register("rateAtBuy")}
                      step="0.01"
                    />
                    {errors.rateAtBuy && (
                      <p className="text-danger m-0">
                        {errors.rateAtBuy.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtSale"
                  >
                    Sale Rate
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="number"
                      className="form-control"
                      id="val-rateAtSale"
                      name="val-rateAtSale"
                      placeholder="Enter Sale rate"
                      {...register("rateAtSale")}
                      step="0.01"
                    />
                    {errors.rateAtSale && (
                      <p className="text-danger m-0">
                        {errors.rateAtSale?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                <button type="submit" className="btn btn-primary mt-2">
                  {title === CRUD_ACTION_TYPE.UPDATE ? UPDATE : SUBMIT}
                </button>
                <button
                  type="button"
                  className="btn btn-danger mt-2"
                  onClick={() => {
                    reset();
                    // setStartDate(today)
                  }}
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
