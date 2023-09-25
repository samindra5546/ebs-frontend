import React, { Fragment } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import DatePicker from "react-datepicker";
import { Form } from "react-bootstrap";
import "react-datepicker/dist/react-datepicker.css";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CommonTable from "../../components/common/CommonTable";
import { useState } from "react";
import { CreateorUpdateCurrency } from "../../components/centralconfiguration";
import { BiSearch } from "react-icons/bi";
import useGET from "../../hooks/use-get.hook";
import { API } from "../../api/endpoints";
import { MdDelete, MdModeEditOutline } from "react-icons/md";
import useDelete from "../../hooks/use-delete";
import { notifySuccess } from "../../../admin/Components/SharedLayouts/Toaster";

function FiscalYearClosing() {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [isChecked, setIsChecked] = useState(false);

  const [year, setFiscalYear] = useState(null);
  // const [searchlayout, setSearchLayout] = useState(false);
  // const [addbtn, setAddBtn] = useState(false);

  // const [page, setPage] = useState(1);
  // const [size, setSize] = useState(20);
  // const [edititem, setEdititem] = useState();
  // const [title, setTitle] = useState();

  return (
    <Fragment>
      <PageTitle
        activeMenu="Create"
        motherMenu="Fiscal Year Closing"
        pageContent="Currency List"
      />

      <div className="container">
        <div className="row">
          <div className="w-50">
            <div className="d-flex w-100">
              <div className="d-flex w-50">
                <span style={{ color: "red", paddingRight: "2px" }}>*</span>
                <span>Action</span>
              </div>
              <div className="d-flex flex-row gap-3 w-50">
                <Form.Check
                  type="radio"
                  label="Year Close"
                  name="radioGroup"
                  value="true"
                  checked={isChecked}
                />
                <Form.Check
                  type="radio"
                  label="Re Open"
                  name="radioGroup"
                  value="false"
                  checked={!isChecked}
                />
              </div>
            </div>
          </div>
          <div className="w-50">
            <div className="d-flex w-100">
              <div className="d-flex w-50">
                <span style={{ color: "red", paddingRight: "2px" }}>*</span>
                <span>Start date</span>
              </div>
              <DatePicker
                selected={startDate}
                disabled={true}
                onChange={(date) => setStartDate(date)}
                selectsStart
                startDate={startDate}
                className="form-control input-datepicker cursor-pointer"
                placeholderText="DD-MM-YYYY"
              />
            </div>
          </div>
          <div className="w-50 pt-3">
            <div className="d-flex w-100">
              <div className="d-flex w-50">
                <span style={{ color: "red", paddingRight: "2px" }}>*</span>
                <span>Fiscal Year</span>
              </div>
              <DatePicker
                selected={endDate}
                onChange={(date) => setEndDate(date)}
                selectsStart
                startDate={endDate}
                className="form-control input-datepicker cursor-pointer"
                placeholderText="End date select"
              />
            </div>
          </div>
          <div className="w-50 pt-3">
            <div className="d-flex w-100">
              <div className="d-flex w-50">
                <span style={{ color: "red", paddingRight: "2px" }}>*</span>
                <span>End Date</span>
              </div>
              <DatePicker
                selected={startDate}
                disabled={true}
                onChange={(date) => setStartDate(date)}
                selectsStart
                startDate={startDate}
                className="form-control input-datepicker cursor-pointer"
                placeholderText="DD-MM-YYYY"
              />
            </div>
          </div>
        </div>
        {/* <div className="search-input d-inline-flex">
                {Boolean() && (
                  <AiOutlineCloseCircle
                    className="search-close"
                    // onClick={() => clearSearch()}
                  />
                )}
              </div> */}
      </div>
    </Fragment>
  );
}

export default FiscalYearClosing;
