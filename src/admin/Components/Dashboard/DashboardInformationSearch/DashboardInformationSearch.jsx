import moment from "moment";
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
// import "react-datepicker/dist/react-datepicker-cssmodules.css";

const DashboardInformationSearch = () => {
  const date = new Date();
  const newDate = date.toDateString();
  const [dateRange, setDateRange] = useState([new Date(), new Date()]);
  const [startDate, endDate] = dateRange;
  const [startD, setStartD] = useState(null);
  const [endD, setEndD] = useState(null);

  console.log(moment(startD).format("DD-MM-YYYY"));
  console.log(moment(endD).format("DD-MM-YYYY"));

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <h4 className="text-uppercase">
            Information for: &nbsp;
            <span className="text-primary text-capitalize">{newDate}</span>
          </h4>
        </div>
      </div>
      <div className="card-body row g-3">
        <div className="col-xl-6 dashboard-information-days-btn d-flex gap-2">
          <button
            className="btn btn-primary"
            onClick={() => {
              setStartD(new Date());
              setEndD(new Date());
            }}
          >
            Today
          </button>
          <button
            className="btn btn-warning"
            onClick={() => {
              setStartD(new Date());
              setEndD(new Date(new Date().setDate(new Date().getDate() + 7)));
            }}
          >
            7 Days
          </button>
          <button
            className="btn btn-success"
            onClick={() => {
              setStartD(new Date());
              setEndD(new Date(new Date().setDate(new Date().getDate() + 30)));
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
            }}
            isClearable={true}
            className="form-control pe-5 "
            placeholderText="Select Date"
          />
          <button className="btn btn-primary">Search</button>
        </div>
      </div>
    </div>
  );
};

export default DashboardInformationSearch;
