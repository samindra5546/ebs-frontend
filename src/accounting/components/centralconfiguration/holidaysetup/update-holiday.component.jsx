//Internal Imports ....
import { API } from '../../../api/endpoints'
import usePut from '../../../hooks/use-put.hook'
import { notifySuccess } from '../../../../admin/Components/SharedLayouts/Toaster'

// External imports ...
import React, { useState, useEffect } from 'react'
import { yupResolver } from '@hookform/resolvers/yup'
import DatePicker from 'react-datepicker'
import { differenceInDays } from 'date-fns'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { Form } from 'react-bootstrap'
import HolidayValidationSchema from '../validation/holiday-validation-Schema'
import useGET from '../../../hooks/use-get.hook'
import CommonFormLayout from '../../common/CommonFormLayout'
import formatDate from '../../../utils/formatDate'

export const UpdateHoliday = ({ items, refetch, closebtn }) => {
    const [selectedFinancialYear, setSelectedFinancialYear] = useState(
        items?.financialYearId || null
    )

    const [startDate, setStartDate] = useState(
        new Date(items?.holidayStartDate)
    )
    const [endDate, setEndDate] = useState(new Date(items?.holidayEndDate))
    const [noOfDays, setNoOfDays] = useState(items?.noOfDays || 0)

    console.log('No Of Days ', noOfDays)

    // Get fetch dropdown for Financial Year.....
    const { data: fiscaldata, isLoading: fiscalLoading } = useGET(
        API.fiscaldropdownyear
    )

    // For Financial Dropdown .....
    const handleSelectChange = (e) => {
        const selectedValue = e.target.value
        setSelectedFinancialYear(selectedValue)
    }

    // Setup the React Hook forms ...
    const {
        handleSubmit,
        control,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(HolidayValidationSchema),
        defaultValues: {
            financialYearName: items?.financialYearId,
            financialYearId: items?.financialYearId,
            holidayStartDate: new Date(items?.holidayStartDate), // Initialize date objects directly
            holidayEndDate: new Date(items?.holidayEndDate),
            noOfDays: items?.noOfDays,
            holidayName: items?.holidayName, // Initialize holidayName
        },
    })

    // financial create mutation
    const onSuccess = (message) => {
        notifySuccess(message)
        reset()
        refetch()
        closebtn()
    }

    // update trigger event .....
    const apiEndpoint = API.UpdateHolidayYear
    const { mutate: updateHoliday, isLoading: holidayLoading } = usePut(
        apiEndpoint,
        onSuccess
    )

    const calculateNoOfDays = (startDate, endDate) => {
        
        if (startDate && endDate) {
            const days = differenceInDays(endDate, startDate)
            setNoOfDays(days)
        } else {
            setNoOfDays(0)
        }
    }

    // handle Submit function ...
    const _handleSubmit = async (data) => {
        try {
            const payload = {
                id: items?.id,
                holidayName: data.holidayName,
                financialYearId: selectedFinancialYear,
                holidayStartDate: formatDate(startDate),
                holidayEndDate: formatDate(endDate),
                noOfDays: noOfDays,
            }
            console.log('Payload', payload)

            const response = await updateHoliday(payload)
            console.log(response)
        } catch (error) {
            console.error('Error submitting the form ', error)
        }
    }

    return (
        <CommonFormLayout closebtn={closebtn} title={'Update Holiday Year'}>
            <div className="card-body">
                <div className="form-validation">
                    <Form onSubmit={handleSubmit(_handleSubmit)}>
                        <div className="row mx-auto ">
                            <div className="col-xl-12">
                                <div className="form-group mb-3 row">
                                    <label
                                        className="col-lg-4 col-form-label"
                                        htmlFor="fiscalyear"
                                    >
                                        Select fiscal Year
                                        <span className="text-danger">
                                            &nbsp;*
                                        </span>
                                    </label>
                                    <div className="col-lg-6">
                                        <Controller
                                            name="financialYearName"
                                            control={control}
                                            render={({ field }) => (
                                                <Form.Control
                                                    as="select"
                                                    {...field}
                                                    onChange={(e) => {
                                                        field.onChange(e)
                                                        handleSelectChange(e)
                                                    }}
                                                >
                                                    {fiscaldata?.data?.length &&
                                                        fiscaldata?.data?.map(
                                                            (item) => (
                                                                <option
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    value={
                                                                        item.id
                                                                    }
                                                                >
                                                                    {item.name}
                                                                </option>
                                                            )
                                                        )}
                                                </Form.Control>
                                            )}
                                        />
                                        {errors && (
                                            <p className="text-danger m-0">
                                                {
                                                    errors.financialYearName
                                                        ?.message
                                                }
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group mb-3 row">
                                    <label
                                        className="col-lg-4 col-form-label"
                                        htmlFor="fiscalyear"
                                    >
                                        Holiday Name
                                        <span className="text-danger">
                                            &nbsp;*
                                        </span>
                                    </label>
                                    <div className="col-lg-6">
                                        <Controller
                                            name="holidayName"
                                            control={control}
                                            render={({ field }) => (
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    {...field}
                                                    placeholder="Holiday Name"
                                                />
                                            )}
                                        />
                                        {errors && (
                                            <p className="text-danger m-0">
                                                {errors.holidayName?.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group mb-3 row">
                                    <label
                                        className="col-lg-4 col-form-label"
                                        htmlFor="holidayStartDate"
                                    >
                                        Start Date
                                        <span className="text-danger">
                                            &nbsp;*
                                        </span>
                                    </label>
                                    <div className="col-lg-6">
                                        <Controller
                                            name="holidayStartDate"
                                            control={control}
                                            render={({ field }) => (
                                                <DatePicker
                                                    selected={startDate}
                                                    onChange={(date) => {
                                                        field.onChange(date)
                                                        setStartDate(date)
                                                        calculateNoOfDays(
                                                            date,
                                                            endDate
                                                        )
                                                    }}
                                                    startDate={startDate}
                                                    className="form-control input-datepicker cursor-pointer"
                                                    dateFormat="yyyy-MM-dd"
                                                />
                                            )}
                                        />
                                    </div>
                                </div>

                                <div className="form-group mb-3 row">
                                    <label
                                        className="col-lg-4 col-form-label"
                                        htmlFor="holidayEndDate"
                                    >
                                        End Date
                                        <span className="text-danger">
                                            &nbsp;*
                                        </span>
                                    </label>
                                    <div className="col-lg-6">
                                        <Controller
                                            name="holidayEndDate"
                                            control={control}
                                            render={({ field }) => (
                                                <DatePicker
                                                    selected={endDate}
                                                    onChange={(date) => {
                                                        field.onChange(date)
                                                        setEndDate(date)
                                                        calculateNoOfDays(
                                                            startDate,
                                                            date
                                                        )
                                                    }}
                                                    startDate={startDate}
                                                    minDate={startDate}
                                                    className="form-control input-datepicker cursor-pointer"
                                                    dateFormat="yyyy-MM-dd"
                                                />
                                            )}
                                        />
                                        {errors && (
                                            <p className="text-danger m-0">
                                                {errors.holidayEndDate?.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group mb-3 row">
                                    <label
                                        className="col-lg-4 col-form-label"
                                        htmlFor="noOfDays"
                                    >
                                        Number of Days
                                        <span className="text-danger">
                                            &nbsp;*
                                        </span>
                                    </label>
                                    <div className="col-lg-6">
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={noOfDays} // Display the calculated value
                                            readOnly // Make the input read-only
                                        />
                                        {errors && (
                                            <p className="text-danger m-0">
                                                {errors.noOfDays?.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                                    <button
                                        type="submit"
                                        className="btn btn-primary mt-2"
                                    >
                                        {holidayLoading
                                            ? 'Loading...'
                                            : 'Update'}
                                    </button>
                                    <button
                                        className="btn btn-danger mt-2"
                                        onClick={() => reset()}
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Form>
                </div>
            </div>
        </CommonFormLayout>
    )
}
