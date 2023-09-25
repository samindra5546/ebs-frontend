import { yupResolver } from '@hookform/resolvers/yup'
import moment from 'moment/moment'
import React, { useState } from 'react'
import 'react-datepicker/dist/react-datepicker.css'
import { useForm } from 'react-hook-form'

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster'
import { API } from '../../../api/endpoints'
import useGET from '../../../hooks/use-get.hook'
import usePost from '../../../hooks/use-post.hook'
import CurrencyRateValidationSchema from '../validation/currencyrate-validation-schema'

export const CreateorUpdateCurrencyRate = ({
  closebtn,
  edititem,
  title,
  refetch,
}) => {
  const [currency, setCurrency] = useState('')
  // Get fetch dropdownyear
  const currencydropdownyear = API.currencydropdownyear
  const {
    data,
    isLoading: IsLoading,
    isError,
    error,
  } = useGET(currencydropdownyear)

  // Get fetch currencyDate
  const validDateCurrencyRate = API.validDateCurrencyRate
  const {
    data: currencyDate,
    isLoading: Isloading,
    iserror,
    Error,
  } = useGET(validDateCurrencyRate)

  console.log(currencyDate?.data?.lastOpenDate, 'currencyDate')

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(CurrencyRateValidationSchema),
    values: {
      currencyInformationId: data?.data[0].id,
    },
  })

  //success response
  const onSuccess = (message) => {
    notifySuccess(message)
    reset()
    refetch()
    closebtn()
  }

  //post CurrencyRate
  const AddCurrencyRate = API.AddCurrencyRate
  const { mutate, isLoading } = usePost(AddCurrencyRate, onSuccess)

  const curencydefaultname = data?.data[0]?.name
  const onSubmit = (data) => {
    data.currencyCode = currency ? currency : curencydefaultname
    mutate(data)
  }

  return (
    <div className="row">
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
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateForDate"
                  >
                    Created Date & Time
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    {/* <Controller
                        name="rateForDate" // Specify the name of the field in the form data
                        control={control}

                        defaultValue={null}
                        render={({ field: { value, ...rest } }) => (
                          <DatePicker
                            selected={value}
                            {...rest}
                            className="form-control input-datepicker cursor-pointer"
                            placeholderText="Start date select"
                          />
                        )}
                      /> */}

                    <input
                      type="text"
                      className="form-control"
                      id="val-rateForDate"
                      name="val-rateForDate"
                      placeholder="Enter Currency Date"
                      {...register('rateForDate')}
                      defaultValue={
                        currencyDate?.data?.lastOpenDate &&
                        moment(currencyDate?.data?.lastOpenDate).format(
                          'yyyy-MM-DD'
                        )
                      }
                      readOnly // Add the readOnly attribute here
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {/* Please Select Rate Date */}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencyInformationId"
                  >
                    Currency Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <select
                      {...register('currencyInformationId')}
                      className="form-control"
                      name="currencyInformationId"
                      onChange={(e) => {
                        const selectedName =
                          e.target.options[e.target.selectedIndex].text
                        setCurrency(selectedName)
                      }}
                    >
                      {data?.data?.map((item, index) => (
                        <option key={index} value={item.id}>{item?.name}</option>
                      ))}
                    </select>
                    {errors.currencyInformationId && (
                      <p className="text-danger m-0">
                        Please Select Currency Code
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtBuy"
                  >
                    Buy Rate
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      id="val-rateAtBuy"
                      name="val-rateAtBuy"
                      placeholder="Enter Buy Rate"
                      {...register('rateAtBuy')}
                    />
                    {errors.rateAtBuy && (
                      <p className="text-danger m-0">Allow Only Number</p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-rateAtSale"
                  >
                    Sale Rate
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      id="val-rateAtSale"
                      name="val-rateAtSale"
                      placeholder="Enter Sale rate"
                      {...register('rateAtSale')}
                    />
                    {errors.rateAtSale && (
                      <p className="text-danger m-0">Allow Only Number</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                <button type="submit" className="btn btn-primary mt-2">
                  {title === 'Edit' ? 'Update' : 'Submit'}
                </button>
                <button
                  className="btn btn-danger mt-2"
                  onClick={() => {
                    reset()
                    // setStartDate(today)
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
