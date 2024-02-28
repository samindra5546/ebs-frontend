import React from 'react';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { getCurrentDate } from '../../../../utilities/dateFormatter';
import AccReactSelectInputController from '../../common/FormController/AccReactSelectInputController';
import AccDatePickerController from '../../common/FormController/AccDatePickerController';
import AccSelectInputController from '../../common/FormController/AccSelectInputController';

const RequisitionFilter = ({ setQuery }) => {
  // schema
  const schema = yup
    .object({
      TransactionNo: yup.string().trim()
    })
    .required();

  // submit form
  const { handleSubmit, setValue, reset, control, watch } = useForm({
    mode: 'all'
    //   resolver: yupResolver(schema),
    //   defaultValues: {
    //     PostingType: 'both',
    //     PostingStatus: 'both',
    //     DateFilter: 'vd',
    //     FromDate: getCurrentDate(),
    //     ToDate: getCurrentDate()
    //   }
  });

  //   onSubmit
  const onSubmit = (data) => {
    //   const searchQuery = Object.entries(data)
    //     .filter((query = []) => Boolean(query[1]))
    //     .map(([key, value]) => `${key}=${value}`)
    //     .join('&');

    //   setQuery(searchQuery);
    //   setPage('1');

    console.log(data);
  };

  //required date
  //requisition type
  //date from
  //date to

  return (
    <div className="form-validation">
      <form className="form-valid row " onSubmit={handleSubmit(onSubmit)}>
        {/* Subject Name */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-SubsidiaryGLName`}>
              Subject
            </label>
          </div>
          <div className="col-xl-7">
            <Controller
              control={control}
              name={'SubsidiaryGLName'}
              defaultValue={''}
              render={({ field: { value, ...field } }) => (
                <>
                  <input
                    type="text"
                    className="form-control"
                    id={`input-SubsidiaryGLName`}
                    placeholder="Subsidiary GL Name"
                    {...field}
                    value={value ?? ''}
                    readOnly
                  />
                </>
              )}
            />
          </div>
        </div>

        {/* Department Name */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-SubsidiaryGLName`}>
              Department
            </label>
          </div>
          <div className="col-xl-7">
            <Controller
              control={control}
              name={'SubsidiaryGLName'}
              defaultValue={''}
              render={({ field: { value, ...field } }) => (
                <>
                  <input
                    type="text"
                    className="form-control"
                    id={`input-SubsidiaryGLName`}
                    placeholder="Subsidiary GL Name"
                    {...field}
                    value={value ?? ''}
                    readOnly
                  />
                </>
              )}
            />
          </div>
        </div>

        {/* Request ID */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-SubsidiaryGLName`}>
              Request ID
            </label>
          </div>
          <div className="col-xl-7">
            <Controller
              control={control}
              name={'SubsidiaryGLName'}
              defaultValue={''}
              render={({ field: { value, ...field } }) => (
                <>
                  <input
                    type="text"
                    className="form-control"
                    id={`input-SubsidiaryGLName`}
                    placeholder="Subsidiary GL Name"
                    {...field}
                    value={value ?? ''}
                    readOnly
                  />
                </>
              )}
            />
          </div>
        </div>

        {/* Request By */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-TransactionId`}>
              Request By
            </label>
          </div>
          <div className="col-xl-7">
            <AccReactSelectInputController
              control={control}
              //   options={transactionList}
              name="TransactionId"
              //   onInputChange={setTransactionId}
            />
          </div>
        </div>

        {/* Status */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-PostingType`}>
              Status
            </label>
          </div>
          <div className="col-xl-7">
            <AccSelectInputController
              control={control}
              name="PostingType"
            //   options={postingTypes}
            />
          </div>
        </div>

        {/* Approved By */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-TransactionId`}>
              Approved By
            </label>
          </div>
          <div className="col-xl-7">
            <AccReactSelectInputController
              control={control}
              //   options={transactionList}
              name="TransactionId"
              //   onInputChange={setTransactionId}
            />
          </div>
        </div>

        {/* From Date*/}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-FromDate`}>
              From Date
            </label>
          </div>
          <div className="col-xl-7">
            <div>
              <AccDatePickerController
                control={control}
                name={'FromDate'}
                placeholder="Select from date"
                dateOnly
                // max={getCurrentDate()}
              />
            </div>
          </div>
        </div>
        {/* To Date*/}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-ToDate`}>
              To Date
            </label>
          </div>
          <div className="col-xl-7">
            <div>
              <AccDatePickerController
                control={control}
                name={'ToDate'}
                placeholder="Select to date"
                dateOnly
                // max={getCurrentDate()}
                // min={watch('FromDate')}
              />
            </div>
          </div>
        </div>

        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center  flex-wrap gap-2 ">
            <button type="submit" className="btn btn-primary px-3">
              Filter
            </button>
            <button
              type="button"
              className="btn btn-danger px-3"
              //   onClick={() => {
              //     reset();
              //     setTransactionId('');
              //     setTransactionList([]);
              //     setSubsidiaryGlCodeIdList([]);
              //     setQuery('');
              //     setPage('1');
              //   }}
            >
              Reset
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default RequisitionFilter;
