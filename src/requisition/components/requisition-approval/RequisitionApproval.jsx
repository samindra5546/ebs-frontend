import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields, {
  Label
} from '../../../accounting/components/common/CommonInputFields';
import { Fragment, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { API } from '../../api/endpoints';
import Select from 'react-select';
import CommonTable from '../../../accounting/components/common/CommonTable';
import { allowOnlyIntegerNumber } from '../../../accounting/utils/commonFunc';
import useGETAcc from './../../../accounting/hooks/use-get.hook';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import requisitionAPI from '../../helpers/requisitionAPI';
import axiosErrorHandler from '../../helpers/axiosErrorHandler';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { useNavigate } from 'react-router-dom';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from './../../utils/routePathName';
import PreviewFiles from '../../../accounting/components/ui/PreviewFiles';
import RichTextEditorController from '../../../common/components/FormComponents/RichTextEditorController';

const headings = [
  {
    label: 'Review Date',
    className: 'w-33',
    key: 'createdDate',
    render: (value) => formatDatewithMonth(value)
  },
  { label: 'Remarks', className: 'w-33', key: 'approverRemarks' },
  { label: 'Review Given By', className: 'w-33', key: 'createdUser' }
];

function RequisitionApprovalCreate({
  formFields,
  requisitionId,
  requisitionData,
  requisitionDropdownList,
  usersList
}) {
  const createUpdateCardHeaderRef = useRef(null);

  const [isEditing] = useState(requisitionId ? true : false);
  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState('');

  // status code
  const status_code = {
    pending: 1,
    approved: 2,
    rejected: 3,
    sendBack: 4,
    sendForApproval: 5
  };

  const navigate = useNavigate();

  // data fetching
  const { data: currencyDropdownData } = useGETAcc(
    API.GET_CURRENCY_INFORMATION_DROPDOWN__URL
  );

  const selectedRequisitionCode = requisitionDropdownList?.filter(
    (item) => item?.value === requisitionData?.requisitionCode
  );

  const selectedNotifyList = requisitionData?.notifyTo?.split(',');
  const _selectedNotifyList = usersList?.filter((user) => {
    if (selectedNotifyList?.includes(user?.email)) {
      return user;
    }
  });

  const selectedApprovedByList = usersList?.filter((item) => {
    return item.id === requisitionData?.approvedBy;
  });
  const _selectedApprovedBy = selectedApprovedByList?.[0];

  const selectedRequisitionDetails = requisitionData?.requisitionDetails.map(
    (item) => {
      return item;
    }
  );

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo: _selectedNotifyList,
    approvedBy: _selectedApprovedBy,
    requisitionDetails: selectedRequisitionDetails
  };

  // form hook
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: isEditing
      ? _requisitionData
      : {
          requisitionDate: new Date(),
          approverRemarks: '',
          remarks: '',
          subject: '',
          department: '',
          requisitionDetails: [
            {
              itemDescription: '',
              amount: 0,
              currencyInformationId: currencyDropdownData?.data?.[0]?.id
            }
          ],
          totalAmountCurrency: currencyDropdownData?.data?.[0]?.code
        },
    values: isEditing
      ? _requisitionData
      : {
          requisitionDetails: [
            {
              itemDescription: '',
              amount: 0,
              currencyInformationId: 1
            }
          ],
          totalAmountCurrency: currencyDropdownData?.data?.[0]?.code
        }
  });

  // submit form
  async function onSubmit(data) {
    if (approvalStatus === 3 && data?.approverRemarks?.length === 0) {
      notifyError('Please write some remarks for Rejection');
      return;
    }

    if (approvalStatus === 4 && data?.approverRemarks?.length === 0) {
      notifyError('Please write some remarks for Send-Back');
      return;
    }
    setIsCreateLoading(true);

    try {
      const userInputData = {
        requisitionId: parseInt(data?.id),
        status: approvalStatus,
        remarks: data?.approverRemarks
      };

      await requisitionAPI.put(
        API.APPROVE_STATUS_REQUISITION__URL,
        userInputData
      );

      if (approvalStatus === 3) {
        notifySuccess('Requisition is Rejected');
      } else if (approvalStatus === 4) {
        notifySuccess('Requisition is SendBacked');
      } else {
        notifySuccess('Requisition is Successfully Approved');
      }

      handleReset();
      setIsCreateLoading(false);
      navigate(REQUISITION_DASHBOARD__ROUTE_PATH);
    } catch (error) {
      setIsCreateLoading(false);
      axiosErrorHandler(error);
    }
  }

  // reset form
  function handleReset() {
    reset({
      approvedBy: '',
      notifyTo: null,
      files: null,
      totalAmountCurrency: currencyDropdownData?.data?.[0]?.code
    });
  }

  const { fields } = useFieldArray({
    control,
    name: 'requisitionDetails'
  });

  // other functions
  const watchRequisitionDetails = watch('requisitionDetails');

  function getTotalAmount() {
    const totalAmount = watchRequisitionDetails?.reduce(
      (amount, requisitionList) => {
        const numericValue = Number(requisitionList?.amount);
        const totalAmount = isNaN(numericValue)
          ? amount
          : amount + numericValue;
        return totalAmount;
      },
      0
    );

    return totalAmount ?? 0;
  }
  return (
    <div ref={createUpdateCardHeaderRef} className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)} encType={'multipart/form-data'}>
          <div className="row p-0 m-0">
            {/* requisition code field */}
            {/* <div className="col-xs-12 col-lg-6">
              <div className="form-group mb-3 row mb-3">
                <label
                  className="col-lg-4 col-form-label mt-0"
                  htmlFor={'requsitionCode'}>
                  {"Requisition Code"}
                </label>
                <div className="col-lg-8">
                  <Controller
                    className="form-control"
                    style={{
                      border: '1px solid #FFFFFF'
                    }}
                    name={'requisitionCode'}
                    {...register('requisitionCode', {
                      required: true
                    })}
                    disabled={true}
                    control={control}
                    render={({ field }) => (
                      <Select
                        className='fs-5'
                        placeholder={isEditing ? `Select Requisition Code` : "System Generated Code"}
                        closeMenuOnSelect={false}
                        options={requisitionDropdownList}
                        isDisabled={true}
                        {...field}
                      />
                    )}
                  />
                  {errors?.requisitionCode && (
                    <p className="text-danger m-0">Please Select User</p>
                  )}
                </div>
              </div>
            </div> */}
            {formFields?.map((formField) => (
              <div
                key={formField?.name}
                className={
                  formField?.name === 'attachment' ||
                  formField?.name === 'subject' ||
                  formField?.name === 'remarks'
                    ? 'col-xs-12'
                    : 'col-xs-12 col-lg-6'
                }>
                <div className="">
                  {formField?.name === 'approvedBy' ||
                  formField?.name === 'notifyTo' ? (
                    <div className="form-group mb-3 row mb-3">
                      <label
                        className="col-lg-4 col-form-label mt-0"
                        htmlFor={formField?.name}>
                        {formField?.label}

                        <span className="text-danger">&nbsp;*</span>
                      </label>

                      <div className="col-lg-8">
                        <Controller
                          className="form-control"
                          style={{
                            border: '1px solid #FFFFFF'
                          }}
                          name={formField?.name}
                          {...register(formField?.name, {
                            required: true
                          })}
                          control={control}
                          render={({ field }) => (
                            <Select
                              className="fs-5"
                              placeholder={`Select ${formField?.label}`}
                              closeMenuOnSelect={false}
                              isMulti={
                                formField?.name === 'approvedBy' ? false : true
                              }
                              options={formField?.options}
                              isDisabled={true}
                              {...field}
                            />
                          )}
                        />
                        {errors?.[formField?.name] && (
                          <p className="text-danger m-0">Please Select User</p>
                        )}
                      </div>
                    </div>
                  ) : formField?.name === 'subject' ? (
                    <div
                      className="form-group mb-3 row mb-3"
                      style={{
                        isolation: 'isolate'
                      }}>
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-2 col-form-label"
                            htmlFor={formField?.name}>
                            Subject
                          </label>
                          <div className="col-lg-10">
                            <input
                              type="text"
                              disabled
                              className="form-control"
                              id="val-subject"
                              name="val-subject"
                              placeholder="Specify Subject"
                              {...register('subject')}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.subject?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : formField?.name === 'remarks' ? (
                    <div
                      className="form-group mb-3 row mb-3"
                      style={{
                        isolation: 'isolate'
                      }}>
                      <div className="col-xl-12">
                        {/* contentBody */}
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-2 col-form-label"
                            htmlFor={formField?.name}>
                            Remarks
                          </label>
                          <div className="col-xl-10">
                            <RichTextEditorController
                              control={control}
                              name={formField?.name}
                              isReadOnly
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : formField?.name === 'attachment' ? (
                    <div
                      className="form-group mb-3 row mb-3"
                      style={{
                        isolation: 'isolate'
                      }}>
                      <label
                        className="col-lg-2 col-form-label mt-0"
                        htmlFor={formField?.name}>
                        {formField?.label}
                        <span className="text-danger">&nbsp;*</span>
                      </label>

                      <div className="col-lg-10 overflow-hidden">
                        {/* previews_files */}
                        <PreviewFiles
                          hideDeleteBtn={true}
                          files={requisitionData?.requisitionAttachments}
                        />
                      </div>
                    </div>
                  ) : (
                    <CommonInputFields
                      control={control}
                      type={formField?.type}
                      name={formField?.name}
                      label={formField?.label}
                      placeholder={formField?.placeholder}
                      options={formField?.options}
                      disabled={formField?.disabled ?? false}
                      errors={errors}
                      {...formField}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="row mx-0 ">
            {/* ----- start requisition details table ----- */}
            <h5 className="mt-2"># Requistion Details</h5>
            <Table
              responsive
              className="table m-0 p-0 table-borderless table-responsive overflow-auto responsive mb-5">
              <thead className="thead-primary">
                <tr className="bg-primary">
                  <th>SL</th>
                  <th>Item Description</th>
                  <th>Amount</th>
                  <th style={{ width: '200px' }}>Currency</th>
                </tr>
              </thead>

              <tbody>
                {fields.map((item, index) => {
                  return (
                    <tr key={item.id}>
                      <td
                        style={{
                          maxWidth: '3rem',
                          whiteSpace: 'nowrap',
                          marginTop: '-20px',
                          transform: 'translateY(-8px)'
                        }}>
                        {index + 1}
                      </td>

                      {/* item description */}
                      <td>
                        <CommonInputFields
                          disabled={true}
                          control={control}
                          type={'text'}
                          name={`requisitionDetails.${index}.itemDescription`}
                          errors={errors}
                        />

                        {errors?.requisitionDetails && (
                          <div className="text-danger">
                            {
                              errors?.requisitionDetails[index]?.itemDescription
                                ?.message
                            }
                          </div>
                        )}
                      </td>

                      {/* amount */}
                      <td className="">
                        <CommonInputFields
                          control={control}
                          type={'number'}
                          name={`requisitionDetails.${index}.amount`}
                          errors={errors}
                          onKeyPress={allowOnlyIntegerNumber}
                          disabled={true}
                        />

                        {errors?.requisitionDetails && (
                          <div className="text-danger">
                            {errors?.requisitionDetails[index]?.amount?.message}
                          </div>
                        )}
                      </td>

                      {/* currency */}
                      <td style={{ width: '200px' }}>
                        <input
                          className="form-control"
                          type="text"
                          disabled
                          value={currencyDropdownData?.data?.[0]?.code}
                          style={{
                            transform: 'translateY(-8px)'
                          }}
                        />
                        <input
                          name={`requisitionDetails.${index}.currencyInformationId`}
                          value={currencyDropdownData?.data?.[0]?.id}
                          type="hidden"
                        />
                      </td>
                    </tr>
                  );
                })}
                {/* total amount row */}
                <tr className="item-center">
                  {/* total amount title */}
                  <td colSpan={2} className="text-end">
                    <p className="fs-4 fw-medium p-1">Total Amount:</p>
                  </td>

                  {/* total amount */}
                  <td>
                    <CommonInputFields
                      errors={errors}
                      type={'number'}
                      name={`totalAmount`}
                      control={control}
                      disabled={true}
                      value={getTotalAmount()?.toFixed(2)}
                    />
                  </td>

                  {/* total amount currency */}
                  <td>
                    <input
                      className="form-control"
                      type="text"
                      disabled
                      value={currencyDropdownData?.data?.[0]?.code}
                      style={{
                        transform: 'translateY(-8px)'
                      }}
                    />
                  </td>
                </tr>
              </tbody>
            </Table>
            {/* ----- end requisition details table ----- */}

            {/* ----- start approver remarks ----- */}
            {/* approval list table */}
            {isEditing &&
            requisitionData?.requisitionApproverRemarks?.length > 0 ? (
              <Fragment>
                <h5 className="mt-5"># Remarks List</h5>
                <CommonTable
                  headings={headings}
                  data={requisitionData?.requisitionApproverRemarks}
                  page={0}
                  size={0}
                />
              </Fragment>
            ) : null}

            <div className="col-12 mb-5">
              <Label label={'📄 Approver Remarks'} />
              <textarea
                className="form-control"
                placeholder="Write Approver Remarks Here..."
                {...register('approverRemarks')}
              />

              {errors.rateAtBuy && (
                <p className="text-danger m-0">
                  {errors?.approverRemarks?.message}
                </p>
              )}
            </div>
            {/* ----- end approver remarks ----- */}

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="submit"
                className="btn btn-danger mt-2"
                disabled={isCreateLoading}
                onClick={() => setApprovalStatus(status_code?.rejected)}>
                {'Reject'}
              </button>

              <button
                type="submit"
                className="btn btn-secondary mt-2"
                disabled={isCreateLoading}
                onClick={() => setApprovalStatus(status_code?.sendBack)}>
                {'Send Back'}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={isCreateLoading}
                onClick={() => setApprovalStatus(status_code?.approved)}>
                {'Approve'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RequisitionApprovalCreate;

