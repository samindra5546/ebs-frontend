import { Fragment, useEffect } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import {
  useDownloadVoidReportData,
  useGetAllVoidReportData,
} from "./useVoidReportData";

import useUrlPagination from "../../../../hooks/useUrlPagination";
import { AppDateInput, AppInput, AppSelect } from "../../Common/FormComponents";
import { getVoidReportForm, setVoidReportForm } from "./voidReportFormState";
import {
  dateFormatter,
  getSubtractedDate,
} from "../../../../utils/dateFormatter";
import { VoidReportTable } from "./VoidReportTable";

const VoidReport = () => {
  const downloadTypes = [
    {
      id: 1,
      name: "Excel",
    },
    {
      id: 2,
      name: "CSV",
    },
  ];

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = getVoidReportForm();

  const selectedDownload = watch("downloadType");

  const { page, size, setTerms, clearTerms, getTermNames } = useUrlPagination();

  // Get All Query

  const { isLoading, data } = useGetAllVoidReportData(
    page,
    size,
    getTermNames()
  );

  // Download Report

  const { isSuccess: downloadSuccess } = useDownloadVoidReportData(
    page,
    size,
    getTermNames(),
    selectedDownload
  );

  useEffect(() => {
    downloadSuccess && setValue("downloadType", 0);
  }, [downloadSuccess]);

  // Submit Handlers

  const submitForm = (data) => {
    setValue("downloadType", 0);
    const payload = {
      FromDate: dateFormatter(data?.fromDate),
      ToDate: dateFormatter(data?.toDate),
      BookingId: data?.bookingId,
    };
    setTerms(payload);
  };

  // Handle Clear

  const handleClear = () => {
    setValue("downloadType", 0);
    reset();
    clearTerms(getTermNames());
  };

  // Handle Days

  const handleDays = (day) => {
    const data = {
      fromDate: dateFormatter(getSubtractedDate(day)),
      toDate: dateFormatter(new Date()),
    };
    setVoidReportForm(data, setValue);
    submitForm(data);
  };

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu="Void Report" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Void Report Control</h4>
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
                            label="From Date"
                            placeholder="Enter From Date"
                            name="fromDate"
                            register={register}
                            errors={errors}
                          />
                        </div>
                        <div className="col-md-4">
                          <AppDateInput
                            label="To Date"
                            placeholder="Enter To Date"
                            name="toDate"
                            register={register}
                            errors={errors}
                          />
                        </div>
                        <div className="col-md-4">
                          <AppInput
                            label="Booking Id"
                            placeholder="Enter Booking Id"
                            name="bookingId"
                            register={register}
                            errors={errors}
                          />
                        </div>
                        <div className="col-md-4">&nbsp;</div>
                      </div>
                    </div>
                    <div className="col-md-2">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                      >
                        {isLoading ? "Searching..." : "Search"}
                      </button>
                    </div>
                  </div>

                  <div className="row">
                    {/* lower section */}
                    <div className="col-md-10">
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
                            className="btn btn-warning"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-2">
                      <AppSelect
                        label="Download As"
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
        </div>

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Void Report List</h4>
            </div>
            <div className="card-body">
              <VoidReportTable
                allCheapestFlights={data}
                cheapestFlightsLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default VoidReport;
