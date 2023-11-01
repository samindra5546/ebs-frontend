import React, { useEffect } from 'react'
import { Controller, useFieldArray } from 'react-hook-form'
import MyJoditEditor from '../hook-form-components/MyJoditEditor'
import PackageImageTable from './PackageImageTable'
import FormLabel from '../common/FormLabel'

const ItineraryItem = ({
  control,
  setValue,
  watch,
  totalDays,
  itineraryElements,
  index,
  remove,
  fieldsLength,
  isLoadingContent
}) => {
  useEffect(() => {
    if (!itineraryElements?.length) return
    const defaultData = watch(`itineraries.${index}.itineraryElementId`)
    setValue(`itineraries.${index}.itineraryElementId`, defaultData)
  }, [itineraryElements])
  return (
    <section className="card shadow-sm rounded my-5">
      <div className="d-flex justify-content-between align-items-center p-2">
        <h3>Itinerary {index + 1 < 10 ? `0${index + 1}` : index + 1}</h3>
        <button
          className="btn btn-danger"
          disabled={fieldsLength === 1}
          onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </div>
      <div className="row">
        <div className="col-lg-6">
          <div className="form-group mb-3 row">
            <FormLabel title="Select Day" required />
            <div className="col-lg-12">
              <Controller
                name={`itineraries.${index}.itineraryDay`}
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <select {...field} className="form-select">
                      <option value="">--Select Day--</option>
                      {Array.from(
                        { length: totalDays ?? 1 },
                        (_, i) => i + 1
                      ).map((item) => {
                        return (
                          <option key={item} value={item}>
                            Day {item < 10 ? `0${item}` : item}
                          </option>
                        )
                      })}
                    </select>
                    {fieldState.error && (
                      <p className="text-danger m-0">
                        {fieldState.error?.message}
                      </p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="form-group mb-3 row">
            <FormLabel title="Itinerary Tittle" required />
            <div className="col-lg-12">
              <Controller
                name={`itineraries.${index}.itineraryTitle`}
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <input
                      {...field}
                      type="text"
                      className="form-control"
                      placeholder="Enter Tour Code"
                    />
                    {fieldState.error && (
                      <p className="text-danger m-0">
                        {fieldState.error?.message}
                      </p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-lg-6">
          <div className="form-group mb-3">
            <FormLabel title="Element" required />
            <div className="row">
              <div className="col-lg-12">
                <Controller
                  name={`itineraries.${index}.itineraryElementId`}
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <select {...field} className="form-select">
                        <option value="">-- Select --</option>
                        {itineraryElements?.length &&
                          itineraryElements.map((item) => (
                            <option key={item?.id} value={item?.id}>
                              {item?.displayName}
                            </option>
                          ))}
                      </select>
                      {fieldState.error && (
                        <p className="text-danger m-0">
                          {fieldState.error?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="form-group mb-3">
            <FormLabel title="Start" required />
            <div className="row">
              <div className="col-lg-6">
                <Controller
                  name={`itineraries.${index}.startTime`}
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <input
                        {...field}
                        type="time"
                        className="form-control"
                        placeholder="From"
                      />
                      {fieldState.error && (
                        <p className="text-danger m-0">
                          {fieldState.error?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="col-lg-6">
                <Controller
                  name={`itineraries.${index}.endTime`}
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <input
                        {...field}
                        type="time"
                        className="form-control"
                        placeholder="From"
                      />
                      {fieldState.error && (
                        <p className="text-danger m-0">
                          {fieldState.error?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="form-group mb-3">
            <label className="col-form-label">Itinerary Description</label>
            <div className="">
              <MyJoditEditor
                control={control}
                name={`itineraries.${index}.description`}
              />
              {/* {errors && <p className="text-danger m-0">{errors.itineraryDes?.message}</p>} */}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 relative">
        {isLoadingContent && (
          <div
            className="absolute top-1 left-0 w-100 h-100 text-white"
            style={{ background: 'rgba(0,0,0,0.4)' }}>
            Loading...
          </div>
        )}
        <PackageImageTable
          name={`itineraries.${index}.itineraryContents`}
          control={control}
          setValue={setValue}
          watch={watch}
          packageContent={{}}
        />
      </div>
    </section>
  )
}

export default ItineraryItem
