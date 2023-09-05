import moment from "moment";
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const DashboardInformationSearch = ({
  fromDate,
  toDate,
  setFromDate,
  setToDate,
}) => {
  const [dateRange, setDateRange] = useState([new Date(), new Date()]);
  const [startDate, endDate] = dateRange;

  const dateRangeDataHandler = () => {
    setFromDate(moment(startDate).format("YYYY-MM-DD"));
    setToDate(moment(endDate).format("YYYY-MM-DD"));
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <h4 className="text-uppercase">
            Information for: &nbsp;
            <span className="text-primary text-capitalize">
              {moment(fromDate).format("LL")}
            </span>
            {!Boolean(fromDate === toDate) && (
              <>
                <span className="text-capitalize"> To </span>
                <span className="text-primary text-capitalize">
                  {moment(toDate).format("LL")}
                </span>
              </>
            )}
          </h4>
        </div>
      </div>
      <div className="card-body row g-3">
        <div className="col-xl-6 dashboard-information-days-btn d-flex gap-2">
          <button
            className="btn btn-primary"
            onClick={() => {
              setFromDate(moment().format("YYYY-MM-DD"));
              setToDate(moment().format("YYYY-MM-DD"));
            }}
          >
            Today
          </button>
          <button
            className="btn btn-warning"
            onClick={() => {
              setFromDate(moment().format("YYYY-MM-DD"));
              setToDate(moment().add(7, "days").format("YYYY-MM-DD"));
            }}
          >
            7 Days
          </button>
          <button
            className="btn btn-success"
            onClick={() => {
              setFromDate(moment().format("YYYY-MM-DD"));
              setToDate(moment().add(30, "days").format("YYYY-MM-DD"));
            }}
          >
            30 Days
          </button>
        </div>
        <div className="col-xl-6 dashboard-information-days-search-bar d-flex  gap-2">
          <DatePicker
            selectsRange={true}
            startDate={startDate}
            endDate={endDate}
            onChange={(update) => {
              setDateRange(update);
              if (update[0] === null && update[1] === null) {
                setFromDate(moment().format("YYYY-MM-DD"));
                setToDate(moment().format("YYYY-MM-DD"));
              }
            }}
            isClearable={true}
            className="form-control pe-5 "
            placeholderText="Select Date"
          />
          <button
            type="button"
            disabled={!startDate || !endDate}
            className="btn btn-primary"
            onClick={() => dateRangeDataHandler()}
          >
            Search
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardInformationSearch;
