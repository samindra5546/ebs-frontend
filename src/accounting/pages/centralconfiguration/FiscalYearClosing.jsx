import React, { Fragment, useState } from "react";
import { Form } from "react-bootstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CommonInputFields from "../../components/common/CommonInputFields";
import useGET from './../../hooks/use-get.hook';
import { API } from './../../api/endpoints';
import { useForm } from 'react-hook-form';
import CommonTable from './../../components/common/CommonTable';

function FiscalYearClosing() {

  const [fiscalYearId, setFiscalId] = useState('');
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
  // Get fetch dropdown for Financial Year.....
  const { data: fiscaldata, isLoading: fiscalLoading } = useGET(
    API.fiscaldropdownyear + '?isActive=true'
  );

  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    setError,
    clearErrors,
    reset
  } = useForm();

  const handleSelectChange = (obj) => {
    console.log('selected fiscal year data: ', obj);
    setFiscalId(obj?.id);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Fiscal Year Closing"
        motherMenu="Periodical Process"
      />

      <div className="row">
        <div className="ool-lg-12">
          <div className="card">
            <div className="card-header" style={{ borderRadius: '0.625rem' }}>
              <h4 className="card-title">Fiscal Year Closing</h4>
            </div>

            <div className="card-body border-1">
              <div className="row">
                {/* fiscal year dropdown */}
                <div className="col-lg-6 col-xl-6">

                  <CommonInputFields
                    label="Financial Year Name"
                    name={'financialYearName'}
                    placeholder="Select Financial Year Name"
                    required={true}
                    dataLabel="name"
                    dataValue="id"
                    options={fiscaldata && fiscaldata?.data}
                    type={'dropdown'}
                    control={control}
                    errors={errors}
                    getSelectedValue={handleSelectChange}
                  />
                </div>

                {/* start date field */}
                <div className="col-lg-6 col-xl-3">
                  <div className="d-flex w-100 align-items-start">
                    <div className="d-flex align-items-center w-50">
                      <span style={{ fontSize: '14px' }}>
                        Start date
                        <span className="text-danger"> *</span>
                      </span>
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

                {/* end date field */}
                <div className="col-lg-6 col-xl-3">
                  <div className="d-flex align-items-start w-100">
                    <div className="d-flex align-items-center w-50">
                      <span style={{ fontSize: '14px' }}>
                        End date
                        <span className="text-danger"> *</span>
                      </span>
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

                {/* year closing button */}
                <div className="col-12 text-center mt-3">
                  <button className="btn btn-primary">
                    Year Close
                  </button>
                </div>

                {/* view review components */}
                <div className="col-12 mt-4">
                {Object.keys(voucherInfo).length > 0 && (
            <fieldset
              className="border rounded"
              style={{ marginBottom: "2%", paddingLeft: "2%" }}
            >
              <legend className="float-none w-auto fs-4 fw-bold">
                Viewed Info
              </legend>

              <div className="d-flex justify-content-start gap-3 fs-3">
                <Badge bg="info" className="mb-2">
                  TNX No - {voucherInfo?.transNo}
                </Badge>
                <Badge bg="success" className="mb-2 ">
                  TXN Date - {formatDate(voucherInfo?.transDate)}
                </Badge>
                <Badge bg="primary" className="mb-2">
                  Value Date - {formatDate(voucherInfo?.clearingDate)}
                </Badge>
              </div>
            </fieldset>
          )}
          <fieldset
            className="border rounded"
            style={{ marginBottom: "2%", paddingLeft: "2%" }}
          >
            <legend className="float-none w-auto fs-4 fw-bold">
              Voucher Info
            </legend>
            <>
              <CommonTable
                // headings={headingsVoucherDetails}
                // data={voucherDetails}
                // isLoading={Isloading}
                // actionIcons={actionIcons}
                page={0}
                disablePagination={true}
                size={0}
                // setSize={setSize}
                // refetch={Rfetech}
              >
                <tr>
                  <td colSpan="2"></td>
                  <td className="text-end">Total Amount</td>
                  <td className="text-end">
                    {/* {totalDrCrAmount()?.totalDrAmount} */}
                  </td>
                  <td className="text-end">
                    {/* {totalDrCrAmount()?.totalCrAmount} */}
                  </td>
                </tr>
              </CommonTable>
            </>
          </fieldset>
                </div>


                {/* confirm year closing button */}
                <div className="col-12 text-center mt-3">
                  <button className="btn btn-primary">
                    Confirm Year Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default FiscalYearClosing;
