// Internal Imports ....

import { API } from "../../../api/endpoints";
import useGET from "../../../hooks/use-get.hook";
import usePost from "../../../hooks/use-post.hook";

import LoadingButton from "../../common/LoadingButton";
import Holiday_Array_validationSchema from "./holidayarray-validation-schema";
import { IoIosArrowDown } from "react-icons/io";

// External Imports .....
import { yupResolver } from "@hookform/resolvers/yup";
import { differenceInDays, addDays } from "date-fns";
import React, { useEffect, useState } from "react";
import { Button, Form, Table } from "react-bootstrap";
import DatePicker from "react-datepicker";
import { Controller, useForm } from "react-hook-form";
import Select from "react-select";

// Icon Imports ....
import { MdRemoveCircle } from "react-icons/md";
import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import accountingAxiosInstance from "../../../utils/accountingAxiosInstance";
import CommonDataLoader from "../../common/CommonDataLoader";
import { SearchLoader } from "../../../assets";
import CommonInputFields from "../../common/CommonInputFields";
import formatDate from "../../../utils/formatDate";
import { formatDatewithMonth } from "../../../../utilities/dateFormatter";

export const CreateHoliday = ({ closebtn, refetch }) => {
  const [fiscalYearId, setFiscalId] = useState(""); // for fiscal year Id
  const [validationErrors, setValidationErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [date, setDate] = useState();

  // For Form Data ....
  const [formData, setFormData] = useState([]);

  // Holiday Data Calling FUnction
  const fetchExistingHolidayData = async (fid) => {
    try {
      setIsLoading(true);
      const response = await accountingAxiosInstance.get(
        API.GetHolidayYearById + fid,
      );
      setDate({
        startDate: response?.data?.data?.financialYearStartDate,
        endDate: response?.data?.data?.financialYearEndDate,
      });

      const data = await response?.data?.data?.holidayList;
      const newData = data?.map((item) => {
        return {
          ...item,
          branchList: item?.branchList?.map((branch) => ({
            label: branch?.name,
            value: branch?.id,
          })),
          branchId: item?.branchList?.map((branch) => branch.id),
        };
      });

      setFormData(data ? newData : ""); // Set the existing holiday data to the state
      setIsLoading(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  // Call Holiday Data UseEffcet Hook...
  useEffect(() => {
    // Fetch the existing holiday data from the API when the component mounts or id changes (for updating)
    if (fiscalYearId) {
      fetchExistingHolidayData(fiscalYearId);
    } else {
      // Initialize with a single empty object for adding new holidays
      setFormData([
        {
          holidayName: "",
          holidayStartDate: null,
          holidayEndDate: null,
          noOfDays: 1,
          branchId: [],
          branchList: [],
          financialYearId: fiscalYearId,
        },
      ]);
    }
  }, [fiscalYearId]);

  // For Financial Dropdown .....
  const handleSelectChange = (obj) => {
    // const selectedId = e.target.value;
    setFiscalId(obj?.id);
  };

  // For Branch DropDown and Multi Select API
  const { data: branchData } = useGET(
    API.Branchdropdownyear + "?isActive=true",
  );

  let optionbranch = branchData?.data?.map((item) => ({
    label: item?.name,
    value: item?.id,
  }));

  // For Holiday Name Changes ...
  const handleHolidayNameChange = (index, value) => {
    setFormData((prevFormData) => {
      const newFormData = [...prevFormData];
      newFormData[index].holidayName = value;
      return newFormData;
    });
  };

  // Get fetch dropdown for Financial Year.....
  const { data: fiscaldata, isLoading: fiscalLoading } = useGET(
    API.fiscaldropdownyear + "?isActive=true",
  );

  // For Initial FIscalYear Id Set ...
  useEffect(() => {
    setFiscalId(fiscaldata && fiscaldata?.data[0]?.id);
    setValue("financialYearName", fiscaldata && fiscaldata?.data[0]?.id);
  }, [fiscaldata]);

  // For handle Add Row...
  const handleAddRow = () => {
    setFormData((prevData) => {
      const newData = [
        ...prevData,
        {
          holidayName: "",
          holidayStartDate: null,
          holidayEndDate: null,
          noOfDays: 0,
          branchId: [],
          branchList: [],
          financialYearId: fiscalYearId,
          isDeleted: false,
        },
      ];

      return newData;
    });
  };

  // For Handle Remove Row
  const handleRemoveRow = (index, itemId) => {
    setFormData((prevFormData) => {
      if (itemId) {
        const updatedFormData = prevFormData.map((item) => {
          if (item.id === itemId) {
            item.isDeleted = true;
          }
          return item;
        });
        return updatedFormData;
      } else {
        const updatedFormData = [...prevFormData];
        updatedFormData.splice(index, 1);
        return updatedFormData;
      }
    });
  };

  // For UseForm Hook .......
  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(Holiday_Array_validationSchema),
    defaultValues: {
      holidays: formData, // Initialize form values with the current state of formData
    },
  });

  // financial create mutation
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closebtn();
  };

  const apiEndpoint = API.AddHolidayYear;
  const { mutate: submitHoliday, isLoading: holidayLoading } = usePost(
    apiEndpoint,
    onSuccess,
  );

  // For manual Validation ....
  const validateHolidayRow = (rowData) => {
    const errors = {
      holidayName: validateHolidayName(rowData.holidayName),
      holidayStartDate: validateDateField(
        rowData.holidayStartDate,
        rowData.holidayEndDate,
      ),
      holidayEndDate: validateDateField(
        rowData.holidayStartDate,
        rowData.holidayEndDate,
      ),
      noOfDays: validateNumberOfDays(rowData.noOfDays),
      branchId: validateBranchId(rowData.branchId),
    };
    return errors;
  };

  const validateForm = () => {
    const newValidationErrors = formData.map((item) =>
      validateHolidayRow(item),
    );
    setValidationErrors(newValidationErrors);

    return !newValidationErrors.some((errors) =>
      Object.values(errors).some((error) => error),
    );
  };

  const modifyFormDate = (formData) => {
    return formData?.map((item) => {
      return {
        ...item,
        holidayStartDate: formatDate(item.holidayStartDate),
        holidayEndDate: formatDate(item.holidayEndDate),
      };
    });
  };

  const _handleSubmit = async () => {
    try {
      if (validateForm()) {
        const modifiedFormData = modifyFormDate(formData);

        submitHoliday(modifiedFormData);
        setValidationErrors([]);
      }
    } catch (validationError) {
      console.error("Error submitting the form", validationError);
    }
  };

  const handleClear = () => {
    fetchExistingHolidayData(fiscalYearId);
  };

  // For Manual Validation .....
  const validateDateField = (startDate, endDate) => {
    if (!startDate) {
      return "Start Date is required";
    }
    if (!endDate) {
      return "End Date is required";
    }
    if (startDate > endDate) {
      return "End Date must be later than Start Date";
    }

    return "";
  };

  const validateHolidayName = (name) => {
    if (!name) {
      return "Holiday Name is required";
    }
    if (name.length < 4) {
      return "Holiday Name must be at least 4 characters long";
    }
    return "";
  };
  const validateBranchId = () => {};
  const validateNumberOfDays = (days) => {
    if (!days) {
      return "Number of Days is required";
    }
    return "";
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <Form onSubmit={handleSubmit(_handleSubmit)}>
          <div className="d-flex justify-content-center ">
            <div
              className="d-flex align-items-center"
              style={{ width: "100%", maxWidth: "550px", marginLeft: "15px" }}
            >
              <CommonInputFields
                label="Financial Year Name"
                name={"financialYearName"}
                placeholder="Select Financial Year Name"
                required={true}
                dataLabel="name"
                dataValue="id"
                options={fiscaldata && fiscaldata?.data}
                type={"dropdown"}
                control={control}
                errors={errors}
                getSelectedValue={handleSelectChange}
              />
              {/* <Form.Control
                as="select"
                style={{ paddingTop: "1px" }}
                {...register("financialYearName")}
                onChange={handleSelectChange}
                placeholder="Select Financial Year"
              >
                {fiscaldata?.data?.length &&
                  fiscaldata?.data?.map((item, index) => (
                    <option key={item?.id} value={item?.id}>
                      {item ? item?.name : ""}
                    </option>
                  ))}
              </Form.Control> */}
              {/* <IoIosArrowDown
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              /> */}
            </div>
          </div>
          <div
            className="row justify-content-end px-4"
            style={{ marginTop: "25px" }}
          >
            <Button
              variant="success"
              className="mb-3 "
              style={{ width: "200px" }}
              onClick={handleAddRow}
            >
              Add
            </Button>
          </div>
          <div className="row px-4" style={{ paddingBottom: "20px" }}>
            {isLoading && <CommonDataLoader />}
            {formData.length > 0 ? (
              <>
                <Table className="primary-table-bordered table-bordered mx-auto">
                  <thead className="thead-primary ">
                    <tr className="w-100">
                      <th className="w-auto">Holiday Name</th>
                      <th className="w-auto">Start Date</th>
                      <th className="w-auto">End Date</th>
                      <th className="w-10">No of Days </th>
                      <th className="w-25">Branch </th>
                      <th className="w-auto">Remove</th>
                    </tr>
                  </thead>

                  <tbody>
                    {/* Add new rows with input fields */}
                    {formData.length > 0 &&
                      formData?.map(
                        (item, index) =>
                          !item?.isDeleted && (
                            <tr key={index}>
                              <td>
                                <Form.Control
                                  type="text"
                                  name={`holidays.${index}.holidayName`}
                                  placeholder="Holiday Name"
                                  value={formData[index]?.holidayName || ""}
                                  onChange={(e) =>
                                    handleHolidayNameChange(
                                      index,
                                      e.target.value,
                                    )
                                  }
                                />

                                {validationErrors[index]?.holidayName && (
                                  <p className="text-danger m-0">
                                    {validationErrors[index]?.holidayName}
                                  </p>
                                )}
                              </td>
                              <td>
                                <Controller
                                  control={control}
                                  name={`holidays.${index}.holidayStartDate`}
                                  render={({ field }) => (
                                    <DatePicker
                                      {...field}
                                      selected={
                                        formData[index]?.holidayStartDate
                                          ? new Date(
                                              formData[index]?.holidayStartDate,
                                            )
                                          : null
                                      }
                                      onChange={(date) => {
                                        setFormData((prevFormData) => {
                                          const newFormData = [...prevFormData];
                                          newFormData[index].holidayStartDate =
                                            date;

                                          if (date) {
                                            const startDate = new Date(date);
                                            const endDate = new Date(
                                              newFormData[index].holidayEndDate,
                                            );

                                            if (startDate > endDate) {
                                              // If start date is after end date, set end date to start date and noOfDays to 1
                                              newFormData[
                                                index
                                              ].holidayEndDate = date;
                                              newFormData[index].noOfDays = 1;
                                            } else {
                                              newFormData[index].noOfDays =
                                                differenceInDays(
                                                  endDate,
                                                  startDate,
                                                ) + 1;
                                            }
                                            newFormData[index].financialYearId =
                                              fiscalYearId;
                                          } else {
                                            newFormData[index].holidayEndDate =
                                              null;
                                            newFormData[index].noOfDays = null;
                                          }

                                          return newFormData;
                                        });
                                      }}
                                      dateFormat="dd-MMM-yyyy"
                                      className="form-control"
                                      placeholderText="Select Start Date"
                                      autoComplete="off"
                                      minDate={new Date(date?.startDate)}
                                      maxDate={new Date(date?.endDate)}
                                    />
                                  )}
                                />
                                {validationErrors[index]?.holidayStartDate && (
                                  <p className="text-danger m-0">
                                    {validationErrors[index]?.holidayStartDate}
                                  </p>
                                )}
                              </td>
                              <td>
                                <Controller
                                  control={control}
                                  name={`holidays.${index}.holidayEndDate`}
                                  render={({ field }) => (
                                    <DatePicker
                                      {...field}
                                      selected={
                                        formData[index]?.holidayEndDate
                                          ? new Date(
                                              formData[index]?.holidayEndDate,
                                            )
                                          : null
                                      }
                                      onChange={(date) => {
                                        setFormData((prevFormData) => {
                                          const newFormData = [...prevFormData];
                                          newFormData[index].holidayEndDate =
                                            date;

                                          if (
                                            newFormData[index]
                                              .holidayStartDate &&
                                            date
                                          ) {
                                            const startDate = new Date(
                                              newFormData[
                                                index
                                              ].holidayStartDate,
                                            );
                                            const endDate = new Date(date);

                                            if (startDate > endDate) {
                                              // If end date is before start date, set start date to end date and noOfDays to 1
                                              newFormData[
                                                index
                                              ].holidayStartDate = date;
                                              newFormData[index].noOfDays = 1;
                                            } else {
                                              newFormData[index].noOfDays =
                                                differenceInDays(
                                                  endDate,
                                                  startDate,
                                                ) + 1;
                                            }
                                          }

                                          return newFormData;
                                        });
                                      }}
                                      dateFormat="dd-MMM-yyyy"
                                      className="form-control"
                                      placeholderText="Select End Date"
                                      autoComplete="off"
                                      minDate={
                                        new Date(
                                          formData[index]?.holidayStartDate,
                                        )
                                      }
                                      maxDate={new Date(date?.endDate)}
                                      disabled={
                                        !formData[index]?.holidayStartDate
                                      }
                                    />
                                  )}
                                />
                                {validationErrors[index]?.holidayEndDate && (
                                  <p className="text-danger m-0">
                                    {validationErrors[index]?.holidayEndDate}
                                  </p>
                                )}
                              </td>
                              <td>
                                <Form.Control
                                  type="number"
                                  placeholder="number of days"
                                  value={Math.max(0, formData[index]?.noOfDays)} // Ensure noOfDays is non-negative
                                  readOnly
                                />
                                {validationErrors[index]?.noOfDays && (
                                  <p className="text-danger m-0">
                                    {validationErrors[index]?.noOfDays}
                                  </p>
                                )}
                              </td>

                              <td>
                                <Controller
                                  className="form-control"
                                  style={{
                                    border: "1px solid #FFFFFF",
                                  }}
                                  name={`holidays.${index}.branchId`}
                                  control={control}
                                  render={({ field }) => (
                                    <Select
                                      {...field}
                                      closeMenuOnSelect={false}
                                      isMulti
                                      options={optionbranch}
                                      value={item?.branchList} // Use selectedBranchIds here
                                      onChange={(selectOption) => {
                                        const selectedIds = selectOption.map(
                                          (option) => parseInt(option?.value),
                                        );

                                        // You can also update the formData if needed
                                        setFormData((prevFormData) => {
                                          const newFormData = [...prevFormData];
                                          newFormData[index].branchId =
                                            selectedIds;
                                          newFormData[index].branchList =
                                            selectOption;
                                          return newFormData;
                                        });
                                      }}
                                      styles={{
                                        menuPortal: (provided) => ({
                                          ...provided,
                                          zIndex: 9999, // Set a higher zIndex value if needed
                                        }),
                                        menuPortalTarget: document.body, // Render the menu in the body
                                      }}
                                    />
                                  )}
                                />
                              </td>
                              <td>
                                <div
                                  onClick={() => {
                                    if (
                                      formData.filter((item) => !item.isDeleted)
                                        .length !== 1
                                    ) {
                                      handleRemoveRow(index, item.id);
                                    }
                                  }}
                                  style={{
                                    justifyContent: "center",
                                    alignItems: "center",
                                    display: "flex",
                                    color:
                                      formData.filter((item) => !item.isDeleted)
                                        .length === 1
                                        ? "gray"
                                        : "red",
                                    cursor:
                                      formData.filter((item) => !item.isDeleted)
                                        .length === 1
                                        ? "default"
                                        : "pointer",
                                  }}
                                >
                                  <MdRemoveCircle
                                    style={{ width: "30px", height: "30px" }}
                                  />
                                </div>
                              </td>
                            </tr>
                          ),
                      )}
                  </tbody>
                </Table>
              </>
            ) : (
              <>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <div>
                    <p
                      style={{
                        textAlign: "center",
                        fontSize: "30px",
                        fontStyle: "bold",
                      }}
                    >
                      No Data Found !
                    </p>
                    <img
                      src={SearchLoader}
                      alt="loader"
                      width={200}
                      height={200}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            {formData?.length < 1 ? (
              <LoadingButton disable={true}>
                {holidayLoading ? "Loading..." : "Save"}
              </LoadingButton>
            ) : (
              <LoadingButton isLoading={holidayLoading} onClick={_handleSubmit}>
                {holidayLoading ? "Loading..." : "Save"}
              </LoadingButton>
            )}

            <button
              className="btn btn-danger mt-2"
              onClick={() => handleClear()}
            >
              Clear
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
};
