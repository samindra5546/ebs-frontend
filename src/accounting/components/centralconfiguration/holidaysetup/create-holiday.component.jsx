// Internal Imports ....

import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';

import LoadingButton from '../../common/LoadingButton';
import Holiday_Array_validationSchema from './holidayarray-validation-schema';

// External Imports .....
import { yupResolver } from '@hookform/resolvers/yup';
import { differenceInDays } from 'date-fns';
import React, { useEffect, useState } from 'react';
import { Button, Form, Table } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';

// Icon Imports ....
import { MdRemoveCircle } from 'react-icons/md';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import CommonDataLoader from '../../common/CommonDataLoader';
import { SearchLoader } from '../../../assets';
import CommonInputFields from '../../common/CommonInputFields';
import formatDate from '../../../utils/formatDate';
import Loading from '../../common/Loading';
// import DatePicker from 'react-datepicker';
import AccDatePickerController from '../../common/AccDatePickerController';

export const CreateHoliday = ({ closebtn, refetch }) => {
  const [fiscalYearId, setFiscalId] = useState(''); // for fiscal year Id
  const [validationErrors, setValidationErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [date, setDate] = useState();

  // For Form Data ....
  const initialFormData = {
    holidayName: '',
    holidayStartDate: null,
    holidayEndDate: null,
    noOfDays: 0,
    branchId: [],
    branchList: [],
    financialYearId: fiscalYearId,
    isDeleted: false
  };

  const [formData, setFormData] = useState([initialFormData]);

  // Holiday Data Calling FUnction
  const fetchExistingHolidayData = async (fid) => {
    setIsLoading(true);

    try {
      const response = await accountingAxiosInstance.get(
        API.GetHolidayYearById + fid
      );
      setDate({
        startDate: (await response?.data?.data?.financialYearStartDate) ?? '',
        endDate: (await response?.data?.data?.financialYearEndDate) ?? ''
      });

      const holidayList = (await response?.data?.data?.holidayList) ?? [];

      if (holidayList && holidayList?.length > 0) {
        const _holidayList = holidayList?.map((item) => {
          return {
            ...item,
            branchList: item?.branchList?.map((branch) => ({
              label: branch?.name,
              value: branch?.id
            })),
            branchId: item?.branchList?.map((branch) => branch.id)
          };
        });
        setValue('holidays', _holidayList);
        setFormData(_holidayList);
      } else {
        setFormData([initialFormData]);
      }
      setIsLoading(false);
    } catch (error) {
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
      setFormData([initialFormData]);
    }
  }, [fiscalYearId]);

  // For Financial Dropdown .....
  const handleSelectChange = (obj) => {
    setFiscalId(obj?.id);
  };

  // For Branch DropDown and Multi Select API
  const { data: branchData } = useGET(
    API.Branchdropdownyear + '?isActive=true&includeHeadOffice=true'
  );

  let optionbranch = branchData?.data?.map((item) => ({
    label: item?.name,
    value: item?.id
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
    API.fiscaldropdownyear + '?isActive=true'
  );

  // For Initial FIscalYear Id Set ...
  useEffect(() => {
    setFiscalId(fiscaldata && fiscaldata?.data?.[0]?.id);
    setValue('financialYearName', fiscaldata && fiscaldata?.data?.[0]?.id);
  }, [fiscaldata]);

  // For handle Add Row...
  const handleAddRow = () => {
    setFormData((prevData) => {
      const newData = [
        ...prevData,
        {
          holidayName: '',
          holidayStartDate: null,
          holidayEndDate: null,
          noOfDays: 0,
          branchId: [],
          branchList: [],
          financialYearId: fiscalYearId,
          isDeleted: false
        }
      ];

      return newData;
    });
  };

  // For Handle Remove Row
  const handleRemoveRow = (index, itemId) => {
    setFormData((prevFormData) => {
      if (itemId) {
        const updatedFormData = prevFormData?.map((item) => {
          if (item?.id === itemId) {
            item.isDeleted = true;
          }
          return item;
        });
        return updatedFormData;
      } else {
        const updatedFormData = [...prevFormData];
        updatedFormData?.splice(index, 1);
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
    setError,
    clearErrors,
    reset
  } = useForm({
    resolver: yupResolver(Holiday_Array_validationSchema),
    defaultValues: {
      holidays: formData // Initialize form values with the current state of formData
    }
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
    onSuccess
  );

  // For manual Validation ....
  const fnValidateFormData = () => {
    const checkErrList = [];

    formData.map((data, index) => {
      if (
        validateHolidayName({
          value: data?.holidayName,
          name: `holidays.${index}.holidayName`
        })
      ) {
        checkErrList.push(true);
      }

      if (
        validateStartDateField({
          value: data?.holidayStartDate,
          name: `holidays.${index}.holidayStartDate`
        })
      ) {
        checkErrList.push(true);
      }

      if (
        validateEndDateField({
          value: data?.holidayEndDate,
          name: `holidays.${index}.holidayEndDate`
        })
      ) {
        checkErrList.push(true);
      }

      if (
        validateNumberOfDays({
          value: data?.noOfDays,
          name: `holidays.${index}.noOfDays`
        })
      ) {
        checkErrList.push(true);
      }
    });

    return checkErrList;
  };

  const modifyFormDate = (formData) => {
    return formData?.map((item) => {
      return {
        ...item,
        holidayStartDate: formatDate(item?.holidayStartDate),
        holidayEndDate: formatDate(item?.holidayEndDate)
      };
    });
  };

  const _handleSubmit = async () => {
    const errorChecker = fnValidateFormData();

    if (!errorChecker?.includes(true)) {
      const modifiedFormData = modifyFormDate(formData);
      submitHoliday(modifiedFormData);
    }
  };

  function handleClear() {
    clearErrors();
    fetchExistingHolidayData(fiscalYearId);
  }

  // For Manual Validation .....
  const setCustomErrMsg = (message) => {
    return {
      type: 'custom',
      message
    };
  };

  // -- holiday name validation
  const validateHolidayName = ({ value, name }) => {
    if (!value) {
      setError(name, setCustomErrMsg('Holiday Name is required'));
      return 'Holiday Name is required';
    }

    if (value?.length < 4) {
      setError(
        name,
        setCustomErrMsg('Holiday Name must be at least 4 characters long')
      );
      return 'Holiday Name must be at least 4 characters long';
    }

    clearErrors(name);
    return '';
  };

  // -- start date validation
  const validateStartDateField = ({ value, name }) => {
    if (!value) {
      setError(name, setCustomErrMsg('Start Date is required'));
      return 'Start Date is required';
    }

    // if (startDateValue > endDateValue) {
    //   setError(endDateName, setCustomErrMsg('End Date must be later than Start Date'))
    //   return 'End Date must be later than Start Date';
    // }

    clearErrors(name);
    return '';
  };

  // -- end date validation
  const validateEndDateField = ({ value, name }) => {
    if (!value) {
      setError(name, setCustomErrMsg('End Date is required'));
      return 'End Date is required';
    }

    clearErrors(name);
    return '';
  };

  // -- days count
  const validateNumberOfDays = ({ value, name }) => {
    if (!value) {
      setError(name, setCustomErrMsg('Number of Days is required'));
      return 'Number of Days is required';
    }

    clearErrors(name);
    return '';
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <Form onSubmit={handleSubmit(_handleSubmit)}>
          <div className="row justify-content-center">
            <div className="col-5">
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
          </div>

          <div
            className="row justify-content-end px-4"
            style={{ marginTop: '25px' }}>
            <Button
              variant="success"
              className="mb-3 "
              style={{ width: '200px' }}
              onClick={handleAddRow}>
              Add
            </Button>
          </div>

          <div className="row px-4" style={{ paddingBottom: '20px' }}>
            {isLoading && <Loading />}

            {!isLoading && formData && formData?.length > 0 && (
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
                    {formData?.map(
                      (item, index) =>
                        !item?.isDeleted && (
                          <tr key={index}>
                            {/* holiday name field */}
                            <td>
                              <Form.Control
                                type="text"
                                name={`holidays.${index}.holidayName`}
                                placeholder="Holiday Name"
                                value={formData?.[index]?.holidayName || ''}
                                onChange={(e) => {
                                  const holidayName = e?.target?.value;
                                  handleHolidayNameChange(
                                    index,
                                    e?.target?.value
                                  );
                                  validateHolidayName({
                                    value: holidayName,
                                    name: `holidays.${index}.holidayName`
                                  });
                                }}
                              />

                              {errors &&
                                errors?.holidays?.[index]?.holidayName && (
                                  <p className="text-danger m-0">
                                    {errors?.holidays?.[index]?.holidayName
                                      ?.message ?? ''}
                                  </p>
                                )}
                            </td>

                            {/* start date field */}
                            <td>
                              {/* <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="fromDate">
                                  From Date
                                  <span className="text-danger">&nbsp;*</span>
                                </label> */}

                              <AccDatePickerController
                                control={control}
                                name={`holidays.${index}.holidayStartDate`}
                                onDateSelect={(date) => {
                                  setFormData((prevFormData) => {
                                    const newFormData = [...prevFormData];
                                    newFormData[index].holidayStartDate =
                                      date || {};

                                    validateStartDateField({
                                      value: date ? new Date(date) : null,
                                      name: `holidays.${index}.holidayStartDate`
                                    });

                                    validateEndDateField({
                                      value:
                                        date ||
                                        newFormData?.[index]?.holidayEndDate
                                          ? new Date(
                                              newFormData?.[
                                                index
                                              ]?.holidayEndDate
                                            )
                                          : null,
                                      name: `holidays.${index}.holidayEndDate`
                                    });

                                    if (date) {
                                      const startDate = new Date(date);
                                      const endDate = new Date(
                                        newFormData[index]?.holidayEndDate
                                      );

                                      if (startDate > endDate) {
                                        // If start date is after end date, set end date to start date and noOfDays to 1
                                        newFormData[index].holidayEndDate =
                                          date || {};

                                        newFormData[index].noOfDays = 1;

                                        validateEndDateField({
                                          value: date,
                                          name: `holidays.${index}.holidayEndDate`
                                        });

                                        validateNumberOfDays({
                                          value: 1,
                                          name: `holidays.${index}.noOfDays`
                                        });
                                      } else {
                                        newFormData[index].noOfDays =
                                          differenceInDays(endDate, startDate) +
                                          1;

                                        validateNumberOfDays({
                                          value:
                                            differenceInDays(
                                              endDate,
                                              startDate
                                            ) + 1,
                                          name: `holidays.${index}.noOfDays`
                                        });
                                      }
                                      newFormData[index].financialYearId =
                                        fiscalYearId;
                                    } else {
                                      newFormData[index].holidayEndDate = null;
                                      newFormData[index].noOfDays = null;

                                      validateEndDateField({
                                        value: null,
                                        name: `holidays.${index}.holidayEndDate`
                                      });

                                      validateNumberOfDays({
                                        value: null,
                                        name: `holidays.${index}.noOfDays`
                                      });
                                    }

                                    return newFormData;
                                  });
                                }}
                                dateOnly
                                canEdit
                                min={new Date(date?.startDate)}
                                max={new Date(date?.endDate)}
                              />
                              {errors &&
                                errors?.holidays?.[index]?.holidayStartDate && (
                                  <p className="text-danger m-0">
                                    {errors?.holidays?.[index]?.holidayStartDate
                                      ?.message ?? ''}
                                  </p>
                                )}
                              {/* <Controller
                                control={control}
                                name={`holidays.${index}.holidayStartDate`}
                                render={({ field }) => (
                                  <DatePicker
                                    {...field}
                                    selected={
                                      formData?.[index]?.holidayStartDate
                                        ? new Date(
                                            formData?.[index]?.holidayStartDate
                                          )
                                        : null
                                    }
                                    onChange={(date) => {
                                      setFormData((prevFormData) => {
                                        const newFormData = [...prevFormData];
                                        newFormData[index].holidayStartDate =
                                          date || {};

                                        validateStartDateField({
                                          value: date ? new Date(date) : null,
                                          name: `holidays.${index}.holidayStartDate`
                                        });

                                        validateEndDateField({
                                          value:
                                            date ||
                                            newFormData?.[index]?.holidayEndDate
                                              ? new Date(
                                                  newFormData?.[
                                                    index
                                                  ]?.holidayEndDate
                                                )
                                              : null,
                                          name: `holidays.${index}.holidayEndDate`
                                        });

                                        if (date) {
                                          const startDate = new Date(date);
                                          const endDate = new Date(
                                            newFormData[index]?.holidayEndDate
                                          );

                                          if (startDate > endDate) {
                                            // If start date is after end date, set end date to start date and noOfDays to 1
                                            newFormData[index].holidayEndDate =
                                              date || {};

                                            newFormData[index].noOfDays = 1;

                                            validateEndDateField({
                                              value: date,
                                              name: `holidays.${index}.holidayEndDate`
                                            });

                                            validateNumberOfDays({
                                              value: 1,
                                              name: `holidays.${index}.noOfDays`
                                            });
                                          } else {
                                            newFormData[index].noOfDays =
                                              differenceInDays(
                                                endDate,
                                                startDate
                                              ) + 1;

                                            validateNumberOfDays({
                                              value:
                                                differenceInDays(
                                                  endDate,
                                                  startDate
                                                ) + 1,
                                              name: `holidays.${index}.noOfDays`
                                            });
                                          }
                                          newFormData[index].financialYearId =
                                            fiscalYearId;
                                        } else {
                                          newFormData[index].holidayEndDate =
                                            null;
                                          newFormData[index].noOfDays = null;

                                          validateEndDateField({
                                            value: null,
                                            name: `holidays.${index}.holidayEndDate`
                                          });

                                          validateNumberOfDays({
                                            value: null,
                                            name: `holidays.${index}.noOfDays`
                                          });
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
                                    yearDropdownItemNumber={100}
                                    scrollableYearDropdown={true}
                                    showMonthDropdown
                                    showYearDropdown
                                  />
                                )}
                              />
                              {errors &&
                                errors?.holidays?.[index]?.holidayStartDate && (
                                  <p className="text-danger m-0">
                                    {errors?.holidays?.[index]?.holidayStartDate
                                      ?.message ?? ''}
                                  </p>
                                )} */}
                            </td>

                            {/* end date field */}
                            <td>
                              {/* <Controller
                                control={control}
                                name={`holidays.${index}.holidayEndDate`}
                                render={({ field }) => (
                                  <DatePicker
                                    {...field}
                                    selected={
                                      formData?.[index]?.holidayEndDate
                                        ? new Date(
                                            formData?.[index]?.holidayEndDate
                                          )
                                        : null
                                    }
                                    onChange={(date) => {
                                      setFormData((prevFormData) => {
                                        const newFormData = [...prevFormData];
                                        newFormData[index].holidayEndDate =
                                          date || {};

                                        validateEndDateField({
                                          value: date ? date : null,
                                          name: `holidays.${index}.holidayEndDate`
                                        });

                                        if (
                                          newFormData?.[index]
                                            ?.holidayStartDate &&
                                          date
                                        ) {
                                          const startDate = new Date(
                                            newFormData?.[
                                              index
                                            ]?.holidayStartDate
                                          );
                                          const endDate = new Date(date);

                                          if (startDate > endDate) {
                                            // If end date is before start date, set start date to end date and noOfDays to 1
                                            newFormData[
                                              index
                                            ].holidayStartDate = date || {};
                                            newFormData[index].noOfDays = 1;
                                          } else {
                                            newFormData[index].noOfDays =
                                              differenceInDays(
                                                endDate,
                                                startDate
                                              ) + 1;

                                            validateNumberOfDays({
                                              value: (newFormData[
                                                index
                                              ].noOfDays =
                                                differenceInDays(
                                                  endDate,
                                                  startDate
                                                ) + 1),
                                              name: `holidays.${index}.noOfDays`
                                            });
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
                                        formData?.[index]?.holidayStartDate
                                      )
                                    }
                                    maxDate={new Date(date?.endDate)}
                                    disabled={
                                      !formData?.[index]?.holidayStartDate
                                    }
                                    yearDropdownItemNumber={100}
                                    scrollableYearDropdown={true}
                                    showMonthDropdown
                                    showYearDropdown
                                  />
                                )}
                              /> */}
                              <AccDatePickerController
                                control={control}
                                name={`holidays.${index}.holidayEndDate`}
                                onDateSelect={(date) => {
                                  setFormData((prevFormData) => {
                                    const newFormData = [...prevFormData];
                                    newFormData[index].holidayEndDate =
                                      date || {};

                                    validateEndDateField({
                                      value: date ? date : null,
                                      name: `holidays.${index}.holidayEndDate`
                                    });

                                    if (
                                      newFormData?.[index]?.holidayStartDate &&
                                      date
                                    ) {
                                      const startDate = new Date(
                                        newFormData?.[index]?.holidayStartDate
                                      );
                                      const endDate = new Date(date);

                                      if (startDate > endDate) {
                                        // If end date is before start date, set start date to end date and noOfDays to 1
                                        newFormData[index].holidayStartDate =
                                          date || {};
                                        newFormData[index].noOfDays = 1;
                                      } else {
                                        newFormData[index].noOfDays =
                                          differenceInDays(endDate, startDate) +
                                          1;

                                        validateNumberOfDays({
                                          value: (newFormData[index].noOfDays =
                                            differenceInDays(
                                              endDate,
                                              startDate
                                            ) + 1),
                                          name: `holidays.${index}.noOfDays`
                                        });
                                      }
                                    }

                                    return newFormData;
                                  });
                                }}
                                dateOnly
                                canEdit
                                min={
                                  new Date(formData?.[index]?.holidayStartDate)
                                }
                                max={new Date(date?.endDate)}
                              />
                              {errors &&
                                errors?.holidays?.[index]?.holidayEndDate && (
                                  <p className="text-danger m-0">
                                    {errors?.holidays?.[index]?.holidayEndDate
                                      ?.message ?? ''}
                                  </p>
                                )}
                            </td>

                            {/* number of days field */}
                            <td>
                              <Form.Control
                                type="number"
                                placeholder="number of days"
                                value={Math.max(0, formData?.[index]?.noOfDays)} // Ensure noOfDays is non-negative
                                readOnly
                              />
                              {errors &&
                                errors?.holidays?.[index]?.noOfDays && (
                                  <p className="text-danger m-0">
                                    {errors?.holidays?.[index]?.noOfDays
                                      ?.message ?? ''}
                                  </p>
                                )}
                            </td>

                            {/* branches list field */}
                            <td>
                              <Controller
                                className="form-control"
                                style={{
                                  border: '1px solid #FFFFFF'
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
                                        (option) => parseInt(option?.value)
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
                                        zIndex: 9999 // Set a higher zIndex value if needed
                                      }),
                                      menuPortalTarget: document.body // Render the menu in the body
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
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  display: 'flex',
                                  color:
                                    formData.filter((item) => !item.isDeleted)
                                      .length === 1
                                      ? 'gray'
                                      : 'red',
                                  cursor:
                                    formData.filter((item) => !item.isDeleted)
                                      .length === 1
                                      ? 'default'
                                      : 'pointer'
                                }}>
                                <MdRemoveCircle
                                  style={{ width: '30px', height: '30px' }}
                                />
                              </div>
                            </td>
                          </tr>
                        )
                    )}
                  </tbody>
                </Table>
              </>
            )}
          </div>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            {formData?.length < 1 ? (
              <LoadingButton disable={true}>
                {holidayLoading ? 'Loading...' : 'Save'}
              </LoadingButton>
            ) : (
              <LoadingButton isLoading={holidayLoading} onClick={_handleSubmit}>
                {holidayLoading ? 'Loading...' : 'Save'}
              </LoadingButton>
            )}

            <button className="btn btn-danger mt-2" onClick={handleClear}>
              Clear
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
};

