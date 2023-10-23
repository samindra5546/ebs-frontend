import { yupResolver } from "@hookform/resolvers/yup";
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import { Controller, useForm } from "react-hook-form";
import { API } from "../../../api/endpoints";
import useGET from "../../../hooks/use-get.hook";
import usePost from "../../../hooks/use-post.hook";

import { MdRemoveCircle } from "react-icons/md";

import { format } from "date-fns";
import { Button, Table } from "react-bootstrap";
import { BiSearch } from "react-icons/bi";
import { useUserContext } from "../../../../context/UserProvider";
import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import CommonInputFields, {
  AutoComplete,
} from "../../common/CommonInputFields";
import SearchModal from "../../common/SearchModal";
import BranchWiseGlValidationSchema from "../validation/branchWise-Gl-validation-schema";

export const CreateorUpdateGlMapping = ({ refetch }) => {
  //STATES
  const [tableData, setTableData] = useState([]);
  const [addSameData, setAddSameData] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { userData } = useUserContext();
  //debouncing the search
  // const [debouncedSearchValue] = useDebounce(glcodeValue, 500)
  // const queryParams = { glCode: glcodeValue }

  const {
    register,
    handleSubmit,
    setValue,
    watch: watchGlValue,
    setFocus,
    reset,
    clearErrors,

    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(BranchWiseGlValidationSchema),
    // defaultValues: {
    //   branchName: userData?.branchName,
    // },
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

  const lastOpenedData = dateData?.data?.lastOpenDate;
  // let formattedDate = formatDate(lastOpenedData);

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    // closebtn()
    setTableData([]);
  };

  //post GlCodeMapping
  const AddGlCodeMapping = API.AddGlCodeMapping;
  const { mutate, isLoading } = usePost(AddGlCodeMapping, onSuccess);

  const onSubmit = (data) => {
    if (
      tableData.some(
        (submittedData) =>
          submittedData.virtualAccountNo === data.virtualAccountNo &&
          submittedData.branchValue?.id === data.branchValue?.id,
      )
    ) {
      setAddSameData(true);
    } else {
      if (data.glCode.length !== 0 && data.branchValue) {
        setTableData([...tableData, data]);
        setAddSameData(false);
      }
    }
  };

  //checking if empty field is trying to push into the table
  const isFieldEmpty = watchGlValue("virtualAccountNo");

  const submitToServer = () => {
    const preparedData = tableData.map(
      ({
        accLevel,
        accSetupDate,
        accStatus,
        allowAutoTransaction,
        allowManualTransaction,
        branchValue,
        virtualAccountId,
        virtualAccountNo,
      }) => ({
        accLevel,
        accSetupDate,
        accStatus,
        allowAutoTransaction,
        allowManualTransaction,
        branchCode: branchValue.code,
        branchId: branchValue.id,
        virtualAccountId,
        virtualAccountNo,
      }),
    );

    mutate(preparedData);
  };

  const handleAutoCompleteChange = (selectedOption, selectedValue) => {
    const selectedGLName = selectedOption ? selectedOption["accName"] : "";
    const selectedAccStatus = selectedOption ? selectedOption["accStatus"] : "";
    const selectedVirtualAccoundId = selectedOption ? selectedOption["id"] : "";
    const selectedVirtualAccountNo = selectedOption
      ? selectedOption["accountNo"]
      : "";
    const selectedAccLevel = selectedOption ? selectedOption["accLevel"] : "";
    const selectedAutoTransaction = selectedOption
      ? selectedOption["allowAutoTransaction"]
      : "";
    const selectedManualTransaction = selectedOption
      ? selectedOption["allowManualTransaction"]
      : "";
    const selectedAccCurrCode = selectedOption
      ? selectedOption["accCurrCode"]
      : "";

    // Set the value of the input field
    setValue("glName", selectedGLName);
    setValue("virtualAccountId", selectedVirtualAccoundId);
    setValue("virtualAccountNo", selectedVirtualAccountNo);
    setValue("accSetupDate", lastOpenedData);
    setValue("accLevel", selectedAccLevel);
    setValue("accCurrCode", selectedAccCurrCode);
    setValue("accStatus", selectedAccStatus);
    setValue("allowAutoTransaction", selectedAutoTransaction);
    setValue("allowManualTransaction", selectedManualTransaction);
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (item) => {
    setValue("glCode", item?.accountNo);
    setValue("virtualAccountNo", item?.accountNo);
    setValue("virtualAccountId", item?.id);
    setValue("accSetupDate", lastOpenedData);
    setValue("glName", item?.accName);
    setValue("accCurrCode", item?.currencyCode);
    setValue("accLevel", item?.accLevel);
    setValue("accStatus", item?.accStatus);
    setValue("allowManualTransaction", item?.allowManualTransaction);
    setValue("allowAutoTransaction", item?.allowAutoTransaction);
  };

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, "EEE");
    return !weekend.includes(abbreviatedDayName);
  };

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError,
  } = useGET(API.FinancialDateTransection);

  const getSelectedValue = (obj) => {
    setValue("branchValue", obj);
  };
  return (
    <div className="card">
      <h4 className="card-title p-4">Add Branch Wise Gl Mapping</h4>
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
                  <label className="col-lg-4 col-form-label" htmlFor="glCode">
                    GL Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-8">
                    <div className="position-relative">
                      <AutoComplete
                        name="glCode"
                        type="autocomplete"
                        label="GL Code"
                        placeholder="Enter GL Code"
                        control={control}
                        asyncOptionsUrl={
                          API.GetByGLCodeForGLMapping + "?glCode="
                        }
                        dataLabel="accountNo"
                        dataValue="accountNo"
                        required={true}
                        getSelectedValue={handleAutoCompleteChange}
                      />
                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-primary"
                        style={{ right: 0 }}
                      >
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="form-group mb-3 row">
                  <label className="col-lg-4 col-form-label" htmlFor="glName">
                    GL Name
                  </label>
                  <div className="col-lg-8">
                    <input
                      disabled
                      type="text"
                      className="form-control"
                      id="glName"
                      name="glName"
                      placeholder="GL Name "
                      {...register("glName")}
                    />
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
                  <div className="col-lg-8 d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      id="accStatus"
                      name="accStatus"
                      {...register("accStatus")}
                    />
                    <span> Active</span>
                  </div>
                </div>
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="allowAutoTransaction"
                  >
                    Auto Transaction
                  </label>
                  <div className="col-lg-8 d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      id="allowAutoTransaction"
                      name="allowAutoTransaction"
                      {...register("allowAutoTransaction")}
                      // checked={autoTransactionApplicable}
                    />
                    <span> Applicable</span>
                  </div>
                </div>
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="allowManualTransaction"
                  >
                    Manual Transaction
                  </label>
                  <div className="col-lg-8 d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      id="allowManualTransaction"
                      name="allowManualTransaction"
                      {...register("allowManualTransaction")}
                    />
                    <span> Applicable</span>
                  </div>
                </div>
              </div>

              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <CommonInputFields
                    label={"Branch"}
                    errors={errors}
                    type={"dropdown"}
                    name={"branchName"}
                    control={control}
                    required={true}
                    asyncOptionsUrl={API.GetBranchesByCompanyId}
                    getSelectedValue={getSelectedValue}
                    dataLabel="code"
                    dataValue="code"
                    placeholder={"Enter Branch"}
                  />
                  {/* <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtBuy"
                  >
                    Branch
                    <span className="text-danger">&nbsp;*</span>
                  </label> */}

                  {/* <div className="col-lg-8">
                    <Controller
                      control={control}
                      name="branchName"
                      render={({ field }) => {
                        return (
                          <div>
                            <Typeahead
                              id={Math.random()}
                              labelKey={'label'}
                              options={
                                branchNameData?.map((option) => ({
                                  label: option['name'] ?? '',
                                  value: option ?? '',
                                })) ?? []
                              }
                              isLoading={branchIsLoading}
                              onChange={(val) => {
                                setValue('branchValue', val[0]?.value)
                              }}
                            />
                          </div>
                        );
                      }}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.branchName?.message}
                      </p>
                    )}
                  </div> */}
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="accSetupDate"
                  >
                    Setup Date
                    {/* <span className="text-danger">&nbsp;*</span> */}
                  </label>

                  <div className="col-lg-8">
                    <Controller
                      name="accSetupDate" // Specify the name of the field in the form data
                      control={control}
                      defaultValue={null}
                      render={({ field: { value, ...rest } }) => (
                        <DatePicker
                          // disabled
                          // value={formatDate(getValues('accSetupDate'))}
                          // value={formatDate(lastOpenedData)}
                          {...rest}
                          className="form-control input-datepicker cursor-pointer"
                          placeholderText="Setup Date"
                          minDate={
                            transectiondate?.data?.backdateTransAllowed
                              ? new Date()
                              : transectiondate?.data?.activeYearFromDate
                              ? new Date(
                                  transectiondate?.data?.activeYearFromDate,
                                )
                              : null
                          }
                          maxDate={
                            transectiondate?.data?.activeYearToDate
                              ? new Date(
                                  transectiondate?.data?.activeYearToDate,
                                )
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
                      )}
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label className="col-lg-4 col-form-label" htmlFor="accLevel">
                    GL Level
                  </label>
                  <div className="col-lg-8">
                    <input
                      disabled
                      type="text"
                      className="form-control"
                      id="accLevel"
                      name="accLevel"
                      placeholder=""
                      {...register("accLevel")}
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="accCurrCode"
                  >
                    CUR
                  </label>
                  <div className="col-lg-8">
                    <input
                      disabled
                      type="text"
                      className="form-control"
                      id="accCurrCode"
                      name="accCurrCode"
                      placeholder="Currency Code"
                      {...register("accCurrCode")}
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                {}
                <button
                  type="submit"
                  // onClick={() => {
                  //   setTableData((prev) => [...prev, getValues("root")]);
                  //   onSubmit(tableData);
                  // }}
                  className="btn btn-primary mt-2"
                  disabled={isFieldEmpty === undefined}
                >
                  Add
                </button>
                <button
                  type="reset"
                  className="btn btn-danger mt-2"
                  onClick={() => {
                    setAddSameData(false);
                    reset();
                  }}
                >
                  Clear
                </button>
              </div>

              {addSameData && (
                <p
                  style={{
                    color: "red",
                    display: "flex",
                    justifyContent: "center",
                    marginTop: "2rem",
                  }}
                >
                  Data is already in the table
                </p>
              )}
            </div>
          </form>
          <div className="card-body">
            <div className="row">
              <Table
                responsive
                className="primary-table-bordered table-bordered"
              >
                <thead className="thead-primary">
                  <tr>
                    <th>Gl Code</th>
                    <th>Gl Name</th>
                    <th>Currency</th>
                    <th>Branch Code</th>
                    <th>Branch Name</th>
                    <th>Remove</th>
                  </tr>
                </thead>

                <tbody>
                  {tableData?.map((item, index) => (
                    <tr key={Math.random()}>
                      <td> {item?.virtualAccountNo}</td>
                      <td> {item?.glName}</td>
                      <td> {item?.accCurrCode}</td>
                      <td> {item?.branchValue?.code}</td>
                      <td> {item?.branchValue?.name}</td>

                      <td>
                        <div
                          onClick={() => {
                            tableData.length !== 1 &&
                              setTableData((prevFormData) =>
                                prevFormData.filter((_, i) => i !== index),
                              );
                          }}
                          style={{
                            justifyContent: "center",
                            alignItems: "center",
                            display: "flex",
                            color: tableData.length === 1 ? "gray" : "red",
                            cursor:
                              tableData.length === 1 ? "default" : "pointer",
                          }}
                        >
                          <MdRemoveCircle
                            style={{
                              width: "30px",
                              height: "30px",
                              color: tableData.length === 1 ? "gray" : "red",
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              {tableData.length > 0 && (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Button style={{ width: "20%" }} onClick={submitToServer}>
                    Save
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={"lg"}
          criteria={"c"}
          getItemFromParentGlTable={getItemFromParentGlTable}
        />
      </div>
    </div>
  );
};
