import React, { useState } from 'react';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
// import { yupResolver } from '@hookform/resolvers/yup';
// import { getCurrentDate } from '../../utilities/dateFormatter';
import AccReactSelectInputController from '../../accounting/components/common/FormController/AccReactSelectInputController';
import AccDatePickerController from '../../accounting/components/common/FormController/AccDatePickerController';
import AccSelectInputController from '../../accounting/components/common/FormController/AccSelectInputController';
import { MdClose } from 'react-icons/md';

import { API } from '../api/endpoints';
import useGET from '../hooks/useGet';
import CommonModal from '../../accounting/components/common/CommonModal';

import styles from './common.module.css';

const RequisitionFilter = () => {
  const [query, setQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  // submit form
  const { handleSubmit, setValue, reset, control, watch } = useForm({
    // mode: 'all'
    //   resolver: yupResolver(schema),
    //   defaultValues: {
    //     FromDate: getCurrentDate(),
    //     ToDate: getCurrentDate()
    //   }
  });

  const modalClose = () => {
    setShowModal(false);
  };

  // Requisition Report
  const { data: getRequisitionReport, isLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_REPORT}?${query}`,
    isEnable: showModal
  });

  //   onSubmit
  const onSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (!searchQuery) return;
    setQuery(searchQuery);

    // const searchParams = new URLSearchParams({
    //   ...data,
    //   fromDate: dateFormatter(data?.fromDate),
    //   toDate: dateFormatter(data?.toDate)
    // });
    // window.open(
    //   `/requisition-report/preview?${searchParams.toString()}`,
    //   '_blank'
    // );

    const searchResult = getRequisitionReport?.data;

    if (searchResult.length > 0) setShowModal(true);
    console.log(getRequisitionReport);
  };

  // User list
  const { data: userDropdownData } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL
  });

  // Status list
  const { data: statusDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_STATUS_DROPDOWN__URL
  });

  // Requisition Type list
  const { data: requisitionTypeDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL
  });

  return (
    <>
      <div className="form-validation">
        <form className="form-valid row " onSubmit={handleSubmit(onSubmit)}>
          {/* Request By */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-CreatedBy`}>
                Request By
              </label>
            </div>
            <div className="col-xl-8">
              <AccReactSelectInputController
                control={control}
                options={
                  userDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}<${item.email}>`
                  })) ?? []
                }
                name="CreatedBy"
                //   onInputChange={setTransactionId}
              />
            </div>
          </div>

          {/* Approved By */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-ApprovedBy`}>
                Approved By
              </label>
            </div>
            <div className="col-xl-8">
              <AccReactSelectInputController
                control={control}
                options={
                  userDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}<${item.email}>`
                  })) ?? []
                }
                name="ApprovedBy"
                //   onInputChange={setTransactionId}
              />
            </div>
          </div>

          {/* Subject Name */}
          <div className="col-xl-4 form-group mb-3 row">
            <div className="col-xl-5">
              <label className="col-form-label fs-5" htmlFor={`input-Subject`}>
                Subject
              </label>
            </div>
            <div className="col-xl-7">
              <Controller
                control={control}
                name={'Subject'}
                defaultValue={''}
                render={({ field: { value, ...field } }) => (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      id={`Subject`}
                      placeholder="Subject Name"
                      {...field}
                      value={value ?? ''}
                      // readOnly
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
                htmlFor={`input-Department`}>
                Department
              </label>
            </div>
            <div className="col-xl-7">
              <Controller
                control={control}
                name={'Department'}
                defaultValue={''}
                render={({ field: { value, ...field } }) => (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      id={`Department`}
                      placeholder="Department Name"
                      {...field}
                      value={value ?? ''}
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
                htmlFor={`input-RequisitionCode`}>
                Request ID
              </label>
            </div>
            <div className="col-xl-7">
              <Controller
                control={control}
                name={'RequisitionCode'}
                defaultValue={''}
                render={({ field: { value, ...field } }) => (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      id={`RequisitionCode`}
                      placeholder="Request ID"
                      {...field}
                      value={value ?? ''}
                    />
                  </>
                )}
              />
            </div>
          </div>

          {/* Status */}
          <div className="col-xl-4 form-group mb-3 row">
            <div className="col-xl-5">
              <label className="col-form-label fs-5" htmlFor={`input-Status`}>
                Status
              </label>
            </div>
            <div className="col-xl-7">
              <AccSelectInputController
                control={control}
                name="Status"
                options={
                  statusDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}`
                  })) ?? []
                }
              />
            </div>
          </div>

          {/* Required Date From*/}
          <div className="col-xl-4 form-group mb-3 row">
            <div className="col-xl-5">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequiredDateFrom`}>
                Required From Date
              </label>
            </div>
            <div className="col-xl-7">
              <div>
                <AccDatePickerController
                  control={control}
                  name={'RequiredDateFrom'}
                  placeholder="Select from date"
                  dateOnly
                  // max={getCurrentDate()}
                />
              </div>
            </div>
          </div>

          {/* Required Date To*/}
          <div className="col-xl-4 form-group mb-3 row">
            <div className="col-xl-5">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequiredDateTo`}>
                Required To Date
              </label>
            </div>
            <div className="col-xl-7">
              <div>
                <AccDatePickerController
                  control={control}
                  name={'RequiredDateTo'}
                  placeholder="Select from date"
                  dateOnly
                  // max={getCurrentDate()}
                />
              </div>
            </div>
          </div>

          {/* Requisition Type */}
          <div className="col-xl-4 form-group mb-3 row">
            <div className="col-xl-5">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequisitionType`}>
                Requisition Type
              </label>
            </div>
            <div className="col-xl-7">
              <AccReactSelectInputController
                control={control}
                //   options={transactionList}requisitionTypeDropdownData
                options={
                  requisitionTypeDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}`
                  })) ?? []
                }
                name="RequisitionType"
                //   onInputChange={setTransactionId}
              />
            </div>
          </div>

          {/* From Date*/}
          <div className="col-xl-4 form-group mb-3 row">
            <div className="col-xl-5">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-CreatedDateFrom`}>
                Created From Date
              </label>
            </div>
            <div className="col-xl-7">
              <div>
                <AccDatePickerController
                  control={control}
                  name={'CreatedDateFrom'}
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
              <label
                className="col-form-label fs-5"
                htmlFor={`input-CreatedDateTo`}>
                Created To Date
              </label>
            </div>
            <div className="col-xl-7">
              <div>
                <AccDatePickerController
                  control={control}
                  name={'CreatedDateTo'}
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
              <button
                type="submit"
                className="btn btn-primary px-3"
                disabled={isLoading}>
                Preview
              </button>
              <button
                type="button"
                disabled={isLoading}
                className="btn btn-danger px-3"
                onClick={() => {
                  reset();
                  //   setTransactionId('');
                  //   setTransactionList([]);
                  //   setSubsidiaryGlCodeIdList([]);
                  //   setQuery('');
                  //   setPage('1');
                }}>
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>

      <CommonModal show={showModal} size={'lg'}>
        <div>
          <div className="d-flex justify-content-between">
            <div>
              <h3>Requisition Report</h3>
            </div>
            <div onClick={modalClose} className={styles.hoverEffectPointer}>
              <MdClose size={18} />
            </div>
          </div>

          {/* <CommonTable
            headings={approversHeadings}
            data={approvers}
            page={0}
            size={0}
          /> */}
        </div>
      </CommonModal>
    </>
  );
};

export default RequisitionFilter;

