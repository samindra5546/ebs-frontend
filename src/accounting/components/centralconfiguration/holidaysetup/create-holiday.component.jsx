// Internal Imports ....

import { API } from '../../../api/endpoints'
import useGET from '../../../hooks/use-get.hook'
import usePost from '../../../hooks/use-post.hook'
import formatDate from '../../../utils/formatDate'
import LoadingButton from '../../common/LoadingButton'
import Holiday_Array_validationSchema from './holidayarray-validation-schema'

// External Imports .....
import { yupResolver } from '@hookform/resolvers/yup'
import { differenceInDays } from 'date-fns'
import React, { useEffect, useState } from 'react'
import { Button, Form, Table } from 'react-bootstrap'
import DatePicker from 'react-datepicker'
import { Controller, useForm } from 'react-hook-form'
import Select from 'react-select'

// Icon Imports ....
import { MdRemoveCircle } from 'react-icons/md'
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster'
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance'

export const CreateHoliday = ({ closebtn, refetch }) => {
  const [fiscalYearId, setFiscalId] = useState('') // for fiscal year Id
  const [validationErrors, setValidationErrors] = useState([])

  // For Form Data ....
  const [formData, setFormData] = useState([])

  const [selectedBranchIds, setSelectedBranchIds] = useState([])

  console.log('Form Data : @', formData)

  // Holiday Data Calling FUnction
  const fetchExistingHolidayData = async (fid) => {
    try {
      const response = await accountingAxiosInstance.get(
        API.GetHolidayYearById + fid,
      );

      const data = await response?.data?.data
      const newData = data?.map((item) => {
        return {
          ...item,
          branchList: item?.branchList?.map((branch) => ({
            label: branch?.name,
            value: branch?.id,
          })),
          branchId: item?.branchList?.map((branch) => branch.id),
        }
      })
      console.log('Yearly Data : ', newData)

      setFormData(data ? newData : '') // Set the existing holiday data to the state
    } catch (error) {
      console.error(error)
    }
  }

  // Call Holiday Data UseEffcet Hook...
  useEffect(() => {
    // Fetch the existing holiday data from the API when the component mounts or id changes (for updating)
    if (fiscalYearId) {
      fetchExistingHolidayData(fiscalYearId)
    } else {
      // Initialize with a single empty object for adding new holidays
      setFormData([
        {
          holidayName: '',
          holidayStartDate: null,
          holidayEndDate: null,
          noOfDays: null,
          branchId: [],
          branchList: [],
          financialYearId: fiscalYearId,
        },
      ])
    }
  }, [fiscalYearId])

  // For Financial Dropdown .....
  const handleSelectChange = (e) => {
    const selectedId = e.target.value
    setFiscalId(selectedId)
  }

  // For Branch DropDown and Multi Select API
  const {
    data: branchData,
    isLoading: IsLoading,
    isError,
    error,
  } = useGET(API.Branchdropdownyear)

  let optionbranch = branchData?.data?.map((item) => ({
    label: item?.name,
    value: item?.id,
  }))

  // For Holiday Name Changes ...
  const handleHolidayNameChange = (index, value) => {
    setFormData((prevFormData) => {
      const newFormData = [...prevFormData]
      newFormData[index].holidayName = value
      return newFormData
    })
  }

  // Get fetch dropdown for Financial Year.....
  const { data: fiscaldata, isLoading: fiscalLoading } = useGET(
    API.fiscaldropdownyear
  )

  // For Initial FIscalYear Id Set ...
  useEffect(() => {
    setFiscalId(fiscaldata?.data ? fiscaldata.data[0]?.id : '')
  }, [fiscaldata])

  // For handle Add Row...
  const handleAddRow = () => {
    setFormData((prevData) => {
      const newData = [
        ...prevData,
        {
          holidayName: '',
          holidayStartDate: null,
          holidayEndDate: null,
          noOfDays: null,
          branchId: [],
          branchList: [],
          financialYearId: fiscalYearId,
          isDeleted: false,
        },
      ]

      return newData
    })
  }

  // For Handle Remove Row
  const handleRemoveRow = (index, itemId) => {
    setFormData((prevFormData) => {
      if (itemId) {
        const updatedFormData = prevFormData.map((item) => {
          if (item.id === itemId) {
            item.isDeleted = true
          }
          return item
        })
        return updatedFormData
      } else {
        const updatedFormData = [...prevFormData]
        updatedFormData.splice(index, 1)
        return updatedFormData
      }
    })
  }

  // For UseForm Hook .......
  const {
    handleSubmit,
    control,
    formState: { errors },
    register,
    reset,
  } = useForm({
    resolver: yupResolver(Holiday_Array_validationSchema),
    defaultValues: {
      holidays: formData, // Initialize form values with the current state of formData
    },
  })

  // financial create mutation
  const onSuccess = (message) => {
    notifySuccess(message)
    reset()
    refetch()
    closebtn()
  }

  const apiEndpoint = API.AddHolidayYear
  const { mutate: submitHoliday, isLoading: holidayLoading } = usePost(
    apiEndpoint,
    onSuccess
  )

  // For manual Validation ....
  const validateHolidayRow = (rowData) => {
    const errors = {
      holidayName: validateHolidayName(rowData.holidayName),
      holidayStartDate: validateDateField(
        rowData.holidayStartDate,
        rowData.holidayEndDate
      ),
      holidayEndDate: validateDateField(
        rowData.holidayStartDate,
        rowData.holidayEndDate
      ),
      noOfDays: validateNumberOfDays(rowData.noOfDays),
      branchId: validateBranchId(rowData.branchId),
    }
    return errors
  }

  const validateForm = () => {
    const newValidationErrors = formData.map((item) => validateHolidayRow(item))
    setValidationErrors(newValidationErrors)

    return !newValidationErrors.some((errors) =>
      Object.values(errors).some((error) => error)
    )
  }

  const _handleSubmit = async () => {
    try {
      if (validateForm()) {
        submitHoliday(formData)
        setValidationErrors([])
      }
    } catch (validationError) {
      console.error('Error submitting the form', validationError)
    }
  }

  const handleClear = () => {
    fetchExistingHolidayData()
  }

  // For Manual Validation .....
  const validateDateField = (startDate, endDate) => {
    if (!startDate) {
      return 'Start Date is required'
    }
    if (!endDate) {
      return 'End Date is required'
    }
    if (startDate > endDate) {
      return 'End Date must be later than Start Date'
    }
    return ''
  }

  const validateHolidayName = (name) => {
    if (!name) {
      return 'Holiday Name is required'
    }
    if (name.length < 4) {
      return 'Holiday Name must be at least 4 characters long'
    }
    return ''
  }
  const validateBranchId = () => {}
  const validateNumberOfDays = (days) => {
    if (!days) {
      return 'Number of Days is required'
    }
    return ''
  }

  return (
    <div className="card-body">
      <div className="form-validation">
        <Form onSubmit={handleSubmit(_handleSubmit)}>
          <div className="d-flex justify-content-center w-100">
            <div className="d-flex justify-content-center align-items-center text-center fw-normal">
              Select Fiscal Year{' '}
              <span className="text-danger" style={{ fontSize: '25px' }}>
                *
              </span>
            </div>
            <div
              className=" d-flex align-items-center"
              style={{ width: '250px', marginLeft: '15px' }}
            >
              <Form.Control
                as="select"
                r
                className=""
                {...register('financialYearName')}
                onChange={handleSelectChange}
                placeholder="Select Financial Year"
              >
                {fiscaldata?.data?.length &&
                  fiscaldata?.data?.map((item, index) => (
                    <option key={item?.id} value={item?.id}>
                      {item ? item?.name : ''}
                    </option>
                  ))}
              </Form.Control>
            </div>
          </div>
          <div
            className="row justify-content-end"
            style={{ marginTop: '25px' }}
          >
            <Button
              variant="success"
              className="mb-3 "
              style={{ width: '200px' }}
              onClick={handleAddRow}
            >
              Add
            </Button>
          </div>
          <div className="row" style={{ paddingBottom: '20px' }}>
            <Table
              responsive
              className="primary-table-bordered table-bordered "
            >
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
                              value={formData[index]?.holidayName || ''}
                              onChange={(e) =>
                                handleHolidayNameChange(index, e.target.value)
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
                                          formData[index]?.holidayStartDate
                                        )
                                      : null
                                  }
                                  onChange={(date) => {
                                    // Calculate noOfDays when startDate changes
                                    const endDate =
                                      formData[index]?.holidayEndDate
                                    setFormData((prevFormData) => {
                                      const newFormData = [...prevFormData]
                                      newFormData[index].holidayStartDate =
                                        formatDate(date)
                                      if (endDate && date) {
                                        newFormData[index].noOfDays =
                                          differenceInDays(endDate, date)
                                        newFormData[index].financialYearId =
                                          fiscalYearId
                                      }
                                      return newFormData
                                    })
                                  }}
                                  dateFormat="yyyy-MM-dd"
                                  className="form-control"
                                  placeholderText="Select Start Date"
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
                                          formData[index]?.holidayEndDate
                                        )
                                      : null
                                  }
                                  onChange={(date) => {
                                    // Calculate noOfDays when endDate changes
                                    const startDate = new Date(
                                      formData[index]?.holidayStartDate
                                    )

                                    if (
                                      startDate &&
                                      date &&
                                      startDate <= date
                                    ) {
                                      setFormData((prevFormData) => {
                                        const newFormData = [...prevFormData]
                                        newFormData[index].holidayEndDate =
                                          formatDate(date)
                                        if (startDate && date) {
                                          newFormData[index].noOfDays =
                                            differenceInDays(
                                              date,
                                              new Date(startDate)
                                            ) + 1
                                        }

                                        return newFormData
                                      })
                                    }
                                  }}
                                  dateFormat="yyyy-MM-dd"
                                  className="form-control"
                                  placeholderText="Select End Date"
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
                              value={item.noOfDays}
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
                                border: '1px solid #FFFFFF',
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
                                    console.log('Branch id:', selectOption)

                                    const selectedIds = selectOption.map(
                                      (option) => parseInt(option?.value)
                                    )
                                    console.log({ selectedIds })

                                    // You can also update the formData if needed
                                    setFormData((prevFormData) => {
                                      const newFormData = [...prevFormData]
                                      newFormData[index].branchId = selectedIds
                                      newFormData[index].branchList =
                                        selectOption
                                      return newFormData
                                    })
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
                                  handleRemoveRow(index, item.id)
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
                                    : 'pointer',
                              }}
                            >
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
          </div>
          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            {formData?.length < 1 ? (
              <LoadingButton disable={true}>
                {holidayLoading ? 'Loading...' : 'Submit'}
              </LoadingButton>
            ) : (
              <LoadingButton isLoading={holidayLoading} onClick={_handleSubmit}>
                {holidayLoading ? 'Loading...' : 'Submit'}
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
  )
}
