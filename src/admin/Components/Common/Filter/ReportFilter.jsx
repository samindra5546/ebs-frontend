/**
 * To add a new filter term to this component
 * You just need to write codes in three places
 *  1. add an entry for the term into the termNames variable
 *  2. add a respective entry to the termsLibrary variable
 *  3. add a validation schema to the schemaLibrary variable (in the filterFormState.js file)
 * Note: In this filter component, fromDate and toDate are non removable.
 */

import { useEffect } from "react";
import { useDownloadFilterData } from "./useFilterData";

import useUrlPagination from "../../../../hooks/useUrlPagination";
import {
  dateFormatter,
  // dateTimeFormatter,
  getSubtractedDate,
} from "../../../../utils/dateFormatter";
import { AppDateInput, AppInput, AppSelect } from "../FormComponents";
import { getFilterForm } from "./filterFormState";
import moment from "moment";
import { fromDateTime, toDateTime } from "../../../../utils/dates";

// this is to ensure that the supplied term name
// and the keys of termsLibrary match with each other
export const termNames = {
  bookingCode: "bookingCode",
};

// topicName goes to the url bar terms is an array
//  of the filter term names that we want to show
export const ReportFilter = ({ title, topicName, terms }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = getFilterForm(terms);
  // this library acts as an index for all our filter terms.
  const termsLibrary = {
    bookingCode: {
      urlName: "BookingCode", // this property goes into the url bar
      inputField: (
        <AppInput
          label="Booking Code"
          placeholder="Enter Booking Code"
          name="bookingCode"
          register={register}
          errors={errors}
        />
      ),
    },
  };

  const downloadTypes = [
    {
      value: "Excel",
      name: "Excel",
    },
    {
      value: "CSV",
      name: "CSV",
    },
  ];

  const selectedDownload = watch("downloadType");

  const { page, size, fromDate, toDate, setFromDate, setToDate } =
    useUrlPagination();

  // Download Report

  useEffect(() => {
    if (selectedDownload === "Excel" || selectedDownload === "CSV") {
      useDownloadFilterData(
        topicName,
        fromDate,
        toDate,
        page,
        size,
        selectedDownload,
      );
      setValue("downloadType", 0);
    }
  }, [selectedDownload]);

  // Submit Handlers

  const submitForm = (data) => {
    setValue("downloadType", 0);
    setFromDate(moment(data?.fromDate).format("YYYY-MM-DDTHH:mm:ss"));
    setToDate(moment(data?.toDate).format("YYYY-MM-DDTHH:mm:ss"));
    return;
    // let payload = {
    //   FromDate: moment(data?.fromDate).format("YYYY-MM-DDTHH:mm:ss"),
    //   ToDate: moment(data?.toDate).format("YYYY-MM-DDTHH:mm:ss"),
    // };
    // setting the filter names
    // which also work as url query parameters
    // terms?.forEach((termName) => {
    //   payload[termsLibrary?.[termName]?.urlName] = data?.[termName];
    // });

    // setFromDate(payload);
  };

  // Handle Clear

  const handleClear = () => {
    setValue("downloadType", 0);
    // reset();
    setFromDate(fromDateTime);
    setToDate(toDateTime);
    setValue("fromDate", fromDateTime);
    setValue("toDate", toDateTime);
    // clearTerms(getTermNames());
  };

  // Handle Days

  const handleDays = (day) => {
    const data = {
      fromDate: dateFormatter(getSubtractedDate(day)) + "T00:00:00",
      toDate: dateFormatter(new Date()) + "T23:59:59",
    };
    // setFilterForm(data, setValue, terms);
    setFromDate(data.fromDate);
    setToDate(data.toDate);
    setValue("fromDate", data.fromDate);
    setValue("toDate", data.toDate);
    submitForm(data);
  };

  useEffect(() => {
    setValue("fromDate", fromDateTime);
    setValue("toDate", toDateTime);
  }, []);

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">{title} Filter</h4>
      </div>

      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            onSubmit={handleSubmit(submitForm)}
            noValidate
          >
            {/* upper section */}
            <div className="row">
              {/* inputs section */}
              <div className="col-md-10">
                <div className="row">
                  <div className="col-md-4">
                    <AppDateInput
                      defaultValue={"2023-09-04T00:00:00"}
                      label="From Date"
                      placeholder="Enter From Date"
                      name="fromDate"
                      register={register}
                      errors={errors}
                    />
                  </div>
                  <div className="col-md-4">
                    <AppDateInput
                      defaultValue={toDateTime}
                      label="To Date"
                      placeholder="Enter To Date"
                      name="toDate"
                      register={register}
                      errors={errors}
                    />
                  </div>
                  {terms?.map((termName) => (
                    <div key={termName} className="col-md-4">
                      {termsLibrary?.[termName]?.inputField}
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </div>
            </div>

            <div className="row">
              {/* lower section */}
              <div className="col-md-9">
                <div className="form-group mb-3  gap-2">
                  <div className="ms-auto d-flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleDays(1)}
                      className="btn btn-primary"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDays(7)}
                      className="btn btn-primary"
                    >
                      7 Days
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDays(30)}
                      className="btn btn-primary"
                    >
                      30 Days
                    </button>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="btn btn-danger"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <AppSelect
                  placeholder="Download As"
                  items={downloadTypes}
                  name="downloadType"
                  register={register}
                  errors={errors}
                />
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
