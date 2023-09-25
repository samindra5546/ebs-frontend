// External Import
import { yupResolver } from '@hookform/resolvers/yup'
import React, { useEffect, useState } from 'react'
import 'react-date-range/dist/styles.css' // Main style file
import 'react-date-range/dist/theme/default.css' // Theme CSS file
import 'react-datepicker/dist/react-datepicker.css'
import { useForm } from 'react-hook-form'

// Internal Import
import {
  notifyError,
  notifySuccess,
} from '../../../../admin/Components/SharedLayouts/Toaster'
import globalAxiosInstance from '../../../../helper/axiosInterceptor'
import { API } from '../../../api/endpoints'
import usePost from '../../../hooks/use-post.hook'
import usePut from '../../../hooks/use-put.hook'
import CurrencyValidationSchema from '../validation/currency-validation-schema'

export const CreateorUpdateCurrency = ({
  closebtn,
  edititem,
  title,
  id,
  refetch,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(CurrencyValidationSchema),
    defaultValues: {
      isActive: true,
    },
    values: {
      currencyCode: edititem?.currencyCode,
      currencyName: edititem?.currencyName,
      currencySymbol: edititem?.currencySymbol,
      currencyUnitName: edititem?.currencyUnitName,
      currencySubUnitName: edititem?.currencySubUnitName,
      baseCurrYn: edititem?.baseCurrYn,
      isActive: edititem?.isActive,
    },
  })

  const [data, setData] = useState()
  const fetchApiData = async () => {
    const basecurrency = API.basecurrency
    try {
      const response = await globalAxiosInstance.get(basecurrency)
      setData(response?.data)
    } catch (error) {
      throw new Error('Error fetching data from API')
    }
  }

  useEffect(() => {
    fetchApiData()
  }, [])

  const onSuccess = (message) => {
    notifySuccess(message)
    reset()
    refetch()
    closebtn()
  }
  //post weekend
  const CurrencyapiEndpoint = API.AddCurrency
  const { mutate, isLoading } = usePost(CurrencyapiEndpoint, onSuccess)

  //update weekend
  const CurrencyUpdateEndpoint = API.getupdateCurrency
  const { mutate: CurrencyUpdate, isLoading: Isloading } = usePut(
    CurrencyUpdateEndpoint,
    onSuccess
  )

  const onSubmit = (data) => {
    if (title !== 'Edit') {
      mutate(data)
    } else {
      data.id = edititem?.id
      CurrencyUpdate(data)
    }
  }
  const _handelnotify = () => {
    if (data === false) {
      notifyError(' BaseCurrency limit is over')
    }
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
                    htmlFor="val-branchName"
                  >
                    Currency Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-8">
                    <input
                      type="text"
                      className="form-control"
                      id="val-currencyCode"
                      name="val-currencyCode"
                      placeholder="Enter currency Code "
                      {...register('currencyCode')}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.currencyCode?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencyName"
                  >
                    Currency Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-8">
                    <input
                      type="text"
                      className="form-control"
                      id="val-currencyName"
                      name="val-currencyName"
                      placeholder="Enter Currency Name"
                      {...register('currencyName')}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.currencyName?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencySymbol"
                  >
                    Symbol
                  </label>
                  <div className="col-lg-8">
                    <input
                      type="text"
                      className="form-control"
                      id="val-currencySymbol"
                      name="val-currencySymbol"
                      placeholder="Enter currencySymbol"
                      {...register('currencySymbol')}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.currencySymbol?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-4 col-form-label" htmlFor="val-unit">
                    Unit
                  </label>
                  <div className="col-lg-8">
                    <input
                      type="text"
                      className="form-control"
                      id="val-currencyUnitName"
                      name="val-currencyUnitName"
                      placeholder="Enter unit Number"
                      {...register('currencyUnitName')}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.currencyUnitName?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-currencySubUnitName"
                  >
                    Sub Unit
                  </label>
                  <div className="col-lg-8">
                    <input
                      type="text"
                      className="form-control"
                      id="val-currencySubUnitName"
                      name="val-currencySubUnitName"
                      placeholder="Enter currencySubUnitName "
                      {...register('currencySubUnitName')}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.currencySubUnitName?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="val-status"
                  >
                    Status
                  </label>
                  <div className="col-lg-4 d-inline-flex gap-1">
                    <input
                      type="checkbox"
                      id="val-isActive"
                      name="val-isActive"
                      placeholder="Enter isActive "
                      {...register('isActive')}
                      // checked
                    />

                    <label className="mt-3" htmlFor="val-isActive">
                      Active
                    </label>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.isActive?.message}
                      </p>
                    )}
                  </div>

                  <div className="col-lg-4 d-inline-flex gap-1">
                    <label className="mt-3" htmlFor="val-baseCurrYn">
                      Base CUR
                    </label>

                    {data === false && !edititem?.baseCurrYn ? (
                      <input
                        type="checkbox"
                        id="isEffective"
                        name="isEffective"
                        placeholder="Enter baseCurrYn "
                        {...register('baseCurrYn')}
                        checked={false}
                        onClick={_handelnotify}
                      />
                    ) : (
                      <input
                        type="checkbox"
                        id="isEffective"
                        name="isEffective"
                        placeholder="Enter baseCurrYn "
                        {...register('baseCurrYn')}
                      />
                    )}

                    <label className="mt-3" htmlFor="val-baseCurrYn">
                      {data === false ? 'No' : 'Yes'}
                    </label>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.baseCurrYn?.message}
                      </p>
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
                  onClick={() => reset()}
                  disabled={title === 'Edit' ? true : false}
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
