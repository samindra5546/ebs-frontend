// External Import
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Controller, useForm } from "react-hook-form";

// Internal Import
import { API } from "../../../api/endpoints";
import FiscalValidationSchema from "../validation/fiscal-validation-schema";

import { Button } from "react-bootstrap";
import { BiSearch } from "react-icons/bi";
import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import { formatDatewithMonth } from "../../../../utilities/dateFormatter";
import useGET from "../../../hooks/use-get.hook";
import usePost from "../../../hooks/use-post.hook";
import usePut from "../../../hooks/use-put.hook";
import formatDate from "../../../utils/formatDate";
import CommonDataLoader from "../../common/CommonDataLoader";
import { AutoComplete } from "../../common/CommonInputFields";
import SearchModal from "../../common/SearchModal";

export const CreateorUpdateFiscal = ({ data, id, closebtn, refetch }) => {
  // All Use State ...
  const [showModal, setShowModal] = useState(false);

  const [isEffective, setIsEffective] = useState(false);
  const [chartofid, setChartOfId] = useState(data?.chartofAccountId);

  useEffect(() => {
    setIsEffective(false);
    if (data?.isEffective) {
      setIsEffective(data?.isEffective);
    }
  }, [data?.isEffective, setIsEffective]);

  // For Date Changes ..
  const handleFromDateChange = useCallback((date) => {
    if (date) {
      const toDateWithOneYear = new Date(date);
      toDateWithOneYear.setFullYear(date.getFullYear() + 1);
      toDateWithOneYear.setDate(date.getDate()); // Set the same day
      toDateWithOneYear.setDate(toDateWithOneYear.getDate() - 1); // Subtract 1 day
      setValue("toDate", toDateWithOneYear);
      const StartDate = new Date(date);
      const formattedFromDate = formatDatewithMonth(StartDate);
      const formattedToDate = formatDatewithMonth(toDateWithOneYear);
      setValue("name", `${formattedFromDate} to ${formattedToDate}`);
    } else {
      setValue("toDate", "");
      setValue("name", "");
    }
  }, []);

  // Get Status
  // const { data: isStatus, isLoading, isError } = useGET(API.IsActive)

  // For Status Checkbox Selection
  const handleCheckboxChange = useCallback((e) => {
    const isChecked = e.target.checked;
    //     if (isError) {
    //       console.error('Error calling API:', isError)
    //       return
    //     }

    //     if (isStatus === false && isChecked) {
    //       notifyError('Active Status limit exceeded')
    //       return // Stop further processing if error notification is shown.
    //     }

    setIsEffective(isChecked);
  }, []);

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  // Initial form values
  const formInitialValues = {
    retainedEarningGlcode: data?.retainedEarningGlcode || "",
    isEffective: data?.isEffective ? true : false,
    name: data?.name || "",
    fromDate: data ? new Date(data.fromDate) : "",
    toDate: data ? new Date(data.toDate) : "",
    retainedEarningGlcodeName: data ? data?.retainedEarningGlcodeName : "",
    chartofAccountId: data?.setChartOfIdchartofAccountId || "",
  };

  // here use React.Hook.UseForm  *************
  const {
    handleSubmit,
    reset,
    control,
    setValue,
    setFocus,
    watch,
    formState: { errors },
  } = useForm({
    resolver: id ? null : yupResolver(FiscalValidationSchema),
    values: formInitialValues,
  });
  // API.GetLastYear
  const {
    data: lastYearData,
    isLoading: lastYearLoading,
    isError: lastYearError,
    refetch: GetLastYearRefetch,
  } = useGET(API.GetLastYear);

  const handleEndDateChange = useCallback((date) => {
    const endDate = new Date(date);
    const formattedEndDate = formatDatewithMonth(endDate);

    if (data?.fromDate) {
      const formattedFromDate = formatDatewithMonth(data?.fromDate);
      setValue("name", `${formattedFromDate} to ${formattedEndDate}`);
    } else if (lastYearData?.fromDate) {
      const formattedFromDate = formatDatewithMonth(lastYearData?.fromDate);
      setValue("name", `${formattedFromDate} to ${formattedEndDate}`);
    } else {
      const fromDate = watch("fromDate");
      const endDate = watch("toDate");
      setValue(
        "name",
        `${formatDatewithMonth(fromDate)} to ${formatDatewithMonth(endDate)}`,
      );
    }
  }, []);

  // set default value for input items
  const fnSetDefaultValues = (data, lastYearData) => {
    if (!data && lastYearData) {
      const lastYearToDate = new Date(lastYearData?.data?.toDate);
      lastYearToDate.setDate(lastYearToDate.getDate() + 1);

      // Calculate the new toDate based on lastYearToDate + 1 year
      const newToDate = new Date(lastYearToDate);
      newToDate.setFullYear(newToDate.getFullYear() + 1);
      newToDate.setDate(newToDate.getDate());
      newToDate.setDate(newToDate.getDate() - 1);

      setValue("fromDate", lastYearToDate);
      setValue("toDate", newToDate);

      const formattedFromDate = formatDatewithMonth(lastYearToDate);
      const formattedToDate = formatDatewithMonth(newToDate);

      setValue("name", `${formattedFromDate} to ${formattedToDate}`);
      setValue(
        "retainedEarningGlcode",
        lastYearData?.data?.retainedEarningGlcode,
      );
      setValue(
        "retainedEarningGlcodeName",
        lastYearData?.data?.retainedEarningGlcodeName,
      );
      setIsEffective(lastYearData?.data?.isEffective);
      setChartOfId(lastYearData?.data?.chartofAccountId);
    } else {
      if (data?.toDate) {
        const lastYearToDate = new Date(data?.toDate);
        lastYearToDate.setDate(lastYearToDate.getDate() + 1);

        // Calculate the new toDate based on lastYearToDate + 1 year
        const newToDate = new Date(lastYearToDate);
        newToDate.setFullYear(newToDate.getFullYear() + 1);
        newToDate.setDate(newToDate.getDate());
        newToDate.setDate(newToDate.getDate() - 1);

        setValue("fromDate", lastYearToDate);
        setValue("toDate", newToDate);
        const formattedFromDate = formatDatewithMonth(lastYearToDate);
        const formattedToDate = formatDatewithMonth(newToDate);
        setValue("name", `${formattedFromDate} to ${formattedToDate}`);
        setValue("retainedEarningGlcode", data?.retainedEarningGlcode);
        setValue("retainedEarningGlcodeName", data?.retainedEarningGlcodeName);
        setIsEffective(data?.isEffective);
        setChartOfId(data?.chartofAccountId);
      }
    }
  };

  useEffect(() => {
    fnSetDefaultValues(data, lastYearData);
  }, [lastYearData, setValue, handleFromDateChange, data]);

  const handleAutoCompleteChange = (selectedOption, selectedValue) => {
    const selectedGLName = selectedOption ? selectedOption["accName"] : "";
    setValue("retainedEarningGlcodeName", selectedGLName); // Set the value of the input field
    setChartOfId(selectedOption?.id);
  };

  // Set Form Values Effect
  useEffect(() => {
    if (id === true) {
      Object.keys(formInitialValues).forEach((key) => {
        setValue(key, data[key]);
      });
    }
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: 75,
    });
  }, [id]);

  const getItemFromParentGlTable = (item) => {
    setValue("retainedEarningGlcode", item?.accountNo);
    setValue("retainedEarningGlcodeName", item?.accName);
  };

  const handleClear = () => {
    fnSetDefaultValues(data, lastYearData);
  };

  // financial create and update mutation ***************
  const onSuccess = (message) => {
    notifySuccess(message);
    GetLastYearRefetch();
    refetch();
    reset();
    closebtn();
    handleClear();
  };

  // API Endpoints
  const apiEndpoint = id ? API.UpdateFiscalYear : API.AddFiscalYear;
  const { mutate: submitOrEditFiscalYear, isLoading: financialLoading } = id
    ? usePut(apiEndpoint, onSuccess)
    : usePost(apiEndpoint, onSuccess);

  if (financialLoading)
    return (
      <div>
        <CommonDataLoader />
      </div>
    );
  // Handle Form Submit
  const _handleSubmit = (formData) => {
    console.log("FormData", formData);
    const payload = {
      fromDate: formatDate(formData.fromDate),
      toDate: formatDate(formData.toDate),
      name: formData.name,
      isEffective: isEffective,
      retainedEarningGlcode: formData.retainedEarningGlcode,
      retainedEarningGlcodeName: formData.retainedEarningGlcodeName,
      chartofAccountId: chartofid,
    };

    if (id === true) {
      submitOrEditFiscalYear({ id: data?.id, ...payload });
    } else {
      submitOrEditFiscalYear(payload);
    }
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <div className="row px-5 pt-3">
            {/* For Date Range ..... */}
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="fromDate">
                  Select Start Date
                  <span className="text-danger">&nbsp;*</span>
                </label>

                <div className="col-lg-6">
                  <Controller
                    control={control}
                    name="fromDate"
                    render={({ field: { value, onChange } }) => {
                      // console.log(

                      //   lastYearData?.totalRows >= 1,
                      //   lastYearData?.hasDependency,
                      //   "@@",
                      // );
                      return (
                        <DatePicker
                          selected={value && new Date(value)}
                          onChange={(date) => {
                            onChange(date);
                            handleFromDateChange(date);
                          }}
                          dateFormat="dd-MMM-yyyy"
                          className="form-control"
                          placeholderText="dd-MMM-yyyy"
                          disabled={
                            data?.hasDependency ||
                            data?.totalRows > 1 ||
                            lastYearData?.data?.totalRows >= 1 ||
                            lastYearData?.data?.hasDependency
                          }
                        />
                      );
                    }}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.fromDate?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="toDate">
                  Select End Date
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <Controller
                    control={control}
                    name="toDate"
                    render={({ field: { value, ...rest } }) => (
                      <DatePicker
                        selected={value && new Date(value)}
                        onChange={(date) => {
                          rest.onChange(date);
                          handleEndDateChange(date); // Call handleFromDateChange to update the name field
                        }}
                        dateFormat="dd-MMM-yyyy"
                        className="form-control"
                        placeholderText="dd-MMM-yyyy"
                        disabled={data?.hasDependency ? true : false}
                      />
                    )}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.toDate?.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="name">
                  Financial Year Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="text"
                        className="form-control"
                        id="name"
                        placeholder="name"
                        disabled={true}
                        {...field}
                      />
                    )}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.name?.message}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="fiscalyear">
                  Status
                </label>
                <div className="col-lg-6 d-flex ">
                  <input
                    className="form-check-input "
                    type="checkbox"
                    id="isEffective"
                    name="isEffective"
                    checked={isEffective}
                    onChange={handleCheckboxChange}
                  />
                  <span className="px-2">{"Active"}</span>
                </div>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.isEffective?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border p-3 mt-4">
            <h6 className="mb-0">GL Code Mapping For Retail Earning</h6>
            <hr className="my-4" />
            <div className="row ">
              <div className="col-xl-6">
                <div className="form-group  row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="fiscalyear"
                  >
                    GL Code
                  </label>
                  <div className="col-lg-6">
                    {/* Pass updated queryParams based on user input */}
                    <div className="position-relative">
                      <AutoComplete
                        name="retainedEarningGlcode"
                        type="autocomplete"
                        label="GL Code"
                        placeholder="Enter GL Code"
                        control={control}
                        asyncOptionsUrl={
                          API.GetByGLCodeForGLMapping + "?isActive=true&glCode="
                        }
                        dataLabel="accountNo"
                        dataValue="accountNo"
                        required={true}
                        getSelectedValue={handleAutoCompleteChange}
                        inputDisable={true}
                      />

                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-primary"
                        style={{
                          right: 0,
                          visibility: "visible",
                          // data?.totalRows > 1 ||
                          // lastYearData?.data?.totalRows > 1
                          //   ? "hidden"
                          //   : "visible",
                        }}
                        onClick={() => {
                          // if (
                          //   data?.hasDependency === false &&
                          //   data?.totalRows <= 1
                          // ) {
                          setShowModal(true);
                          // } else {
                          //   setShowModal(false);
                          // }
                        }}
                      >
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    </div>

                    {errors && (
                      <p className="text-danger m-0">
                        {errors.retainedEarningGlcode?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="retainedEarningGlcodeName"
                  >
                    GL Name
                  </label>
                  <div className="col-lg-6">
                    <Controller
                      name="retainedEarningGlcodeName" // Make sure this matches the name attribute
                      control={control}
                      disabled
                      render={({ field }) => (
                        <input
                          type="text"
                          className="form-control"
                          id="retainedEarningGlcodeName"
                          placeholder="text"
                          {...field}
                          readOnly={true}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button type="submit" className="btn btn-primary mt-2">
              {id ? "Update" : "Submit"}
            </button>
            <div
              className="btn btn-danger mt-2 align-items-center d-flex"
              onClick={() => handleClear()}
            >
              Clear
            </div>
          </div>
        </form>

        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={"lg"}
          criteria={"c"}
          status={true}
          getItemFromParentGlTable={getItemFromParentGlTable}
        />
      </div>
    </div>
  );
};
