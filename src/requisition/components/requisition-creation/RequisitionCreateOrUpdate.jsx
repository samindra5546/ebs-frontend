import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields, { Label } from '../../../accounting/components/common/CommonInputFields';
import { Fragment, useContext, useEffect, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { API } from '../../api/endpoints';
import Select from 'react-select';
import CustomAttachment from '../custom/CustomAttachment';
import CommonTable from '../../../accounting/components/common/CommonTable';
import { allowOnlyIntegerNumber } from './../../../accounting/utils/commonFunc';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import useGETAcc from './../../../accounting/hooks/use-get.hook';
import requisitionAPI from '../../helpers/requisitionAPI';
import axiosErrorHandler from '../../helpers/axiosErrorHandler';
import { DeleteIdContext } from '../../context/DeleteIdContext';
import { useNavigate } from 'react-router-dom';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '../../utils/routePathName';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';

const headings = [
  { label: "Review Date", className: "w-33", key: 'createdDate', render: (value) => formatDatewithMonth(value) },
  { label: "Remarks", className: "w-33", key: 'approverRemarks' },
  { label: "Review Given By", className: "w-33", key: 'createdUser' },
];

export default function RequisitionCreateOrUpdate({
  formFields,
  requisitionId,
  requisitionData,
  requisitionDropdownList,
  usersList,
  setRequisitionId
}) {
  const [isEditing, setIsEditing] = useState(requisitionId ? true : false)

  const createUpdateCardHeaderRef = useRef(null);
  const navigate = useNavigate();

  const { deletedIds } = useContext(DeleteIdContext);
  const _deletedIds = deletedIds?.filter((item) => item !== '');

  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [isSendForApproval, setIsSendForApproval] = useState(false);

  const gotoDashBoard = () => navigate(REQUISITION_DASHBOARD__ROUTE_PATH)
  // data fetching
  const {
    data: currencyDropdownData,
    isLoading: currencyDropdownLoading
  } = useGETAcc(API.GET_CURRENCY_INFORMATION_DROPDOWN__URL);

  const selectedRequisitionCode = requisitionDropdownList?.filter((item) => item?.value === requisitionData?.requisitionCode);

  const selectedNotifyList = requisitionData?.notifyTo?.split(',')
  const _selectedNotifyList = usersList?.filter((user) => {
    if (selectedNotifyList?.includes(user?.email)) {
      return user
    }
  })

  const selectedApprovedByList = usersList?.filter((item) => {
    return item?.id === requisitionData?.approvedBy
  });
  const _selectedApprovedBy = selectedApprovedByList?.[0]

  const selectedRequisitionDetails = requisitionData?.requisitionDetails.map((item) => {
    return item
  });

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    requisitionCode: selectedRequisitionCode,
    notifyTo: _selectedNotifyList,
    approvedBy: _selectedApprovedBy,
    requisitionDetails: selectedRequisitionDetails,
  };

  // form hook
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValue,
    setError,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: isEditing ? _requisitionData : {
      requisitionDate: new Date(),
      remarks: '',
      subject: '',
      department: '',
      requisitionDetails: [{
        itemDescription: '',
        amount: 0,
        currencyInformationId: currencyDropdownData?.data?.[0]?.id,
      }],
      totalAmountCurrency: currencyDropdownData?.data?.[0]?.code,
    },
    values: isEditing ? _requisitionData : {
      status: 1,
      requisitionDetails: [{
        itemDescription: '',
        amount: 0,
        currencyInformationId: 1,
      }],
      totalAmountCurrency: currencyDropdownData?.data?.[0]?.code,
    }
  });

  // submit form
  async function onSubmit(data) {
    setIsCreateLoading(true)
    // notifyto => email string
    const notifyTo = data?.notifyTo?.map((user) => {
      return `${user?.email}`;
    })?.join();

    // approved by => single integer value
    const _approvedBy = Object.entries(data?.approvedBy)?.map(([key, value]) => {
      if (key === 'value') {
        return value;
      }
    })?.join("");
    const approvedBy = parseInt(_approvedBy);

    const requisitionType = parseInt(data?.requisitionType)

    const priority = parseInt(data?.priority)

    const totalAmount = getTotalAmount();

    if (isEditing) {
      // Updating
      try {
        const requisitionInputDataUpdate = {
          id: parseInt(data?.id),
          requisitionCode: data?.requisitionCode?.[0]?.value,
          requisitionDate: data?.requisitionDate,
          requisitionType: requisitionType,
          subject: data?.subject,
          priority: priority,
          requiredDate: data?.requiredDate,
          department: data?.department,
          remarks: data?.remarks,
          notifyTo: notifyTo,
          approvedBy: approvedBy,
          totalAmount: totalAmount,
          requisitionDetails: data?.requisitionDetails,
        };

        // send for approval --
        if (isSendForApproval) {
          const sendForApprovalResponse = await requisitionAPI.put(API.SEND_FOR_APPROVAL__URL, requisitionInputDataUpdate);

          notifySuccess(sendForApprovalResponse)

          gotoDashBoard()
        }

        const updateRequisitionResponse = await requisitionAPI.put(API.UPDATE_REQUISITION__URL, requisitionInputDataUpdate);

        notifySuccess("Requisition Updated Successfully: ", updateRequisitionResponse?.data?.message)

        setIsCreateLoading(false)

        if ((_deletedIds?.length > 0) && (data?.files?.length > 0)) {
          // remove and create new attachment
          const formData = new FormData();
          for (let i = 0; i < _deletedIds?.length; i++) {
            formData.append('deletedId', String(_deletedIds[i]));
          }
          for (let i = 0; i < data.files?.length; i++) {
            formData.append('files', data?.files?.[i]);
          }
          formData.append('requisitionId', parseInt(data?.id))

          try {
            await requisitionAPI.post(API.UPDATE_REQUISITION_ATTACHEMENT__URL, formData, {
              headers: {
                'Content-Type': 'multipart/form-data',
              }
            })
  
            notifySuccess("Requisition Attachment Updated Successfully")
  
            setIsCreateLoading(false)
            handleReset();
            gotoDashBoard();
          } catch (error) {
            axiosErrorHandler(error)
          }
        } else if (data?.files?.length > 0) {
          // create new attachments
          const formData = new FormData();
          for (let i = 0; i < _deletedIds?.length; i++) {
            formData.append('deletedId', String(_deletedIds[i]));
          }
          const deletedIds = JSON.stringify(_deletedIds);
          formData.append('deletedId', deletedIds);
          for (let i = 0; i < data?.files?.length; i++) {
            formData.append('files', data?.files[i]);
          }
          formData.append('requisitionId', parseInt(data?.id))

          try {
            await requisitionAPI.post(API.CREATE_REQUISITION_ATTACHMENT__URL, formData, {
              headers: {
                'Content-Type': 'multipart/form-data',
              }
            })
  
            notifySuccess("Requisition Attachment Updated Successfully")
  
            setIsCreateLoading(false)
            handleReset();
            gotoDashBoard();
          } catch (error) {
            axiosErrorHandler(error)
          }
        } else if (_deletedIds?.length > 0) {
          // remove attachments
          try {
            const formData = new FormData();
            for (let i = 0; i < _deletedIds?.length; i++) {
              formData.append('DeletedId', String(_deletedIds[i]));
            }
            for (let i = 0; i < data?.files?.length; i++) {
              formData.append('Files', data?.files?.[i]);
            }

            formData.append('RequisitionId', parseInt(data?.id))

            try {
              await requisitionAPI.post(API.UPDATE_REQUISITION_ATTACHEMENT__URL, formData, {
                headers: {
                  'Content-Type': 'multipart/form-data',
                }
              })

              notifySuccess("Requisition Attachment Updated Successfully")
  
              setIsCreateLoading(false)
              handleReset();
              gotoDashBoard();
            } catch (error) {
              axiosErrorHandler(error)
            }
          } catch (error) {
            axiosErrorHandler(error)
          }
        }

        setIsCreateLoading(false)
        handleReset();
      } catch (error) {
        setIsCreateLoading(false)
        axiosErrorHandler(error)
      }
    } else {
      try {
        const requisitionInputData = {
          requisitionDate: data?.requisitionDate,
          requisitionType: requisitionType,
          subject: data?.subject,
          priority: priority,
          requiredDate: data?.requiredDate,
          department: data?.department,
          remarks: data?.remarks,
          notifyTo: notifyTo,
          approvedBy: approvedBy,
          totalAmount: totalAmount,
          requisitionDetails: data?.requisitionDetails,
        };

        // send for approval --
        if (isSendForApproval) {
          const sendForApprovalResponse = await requisitionAPI.put(API.SEND_FOR_APPROVAL__URL, requisitionInputData);

          notifySuccess(sendForApprovalResponse)
          gotoDashBoard()
        }

        // creating --
        const createRequisitionResponse = await requisitionAPI.post(API.CREATE_REQUISITION__URL, requisitionInputData)

        const requisitionData = createRequisitionResponse?.data?.data ?? {};
        notifySuccess("Requisition: ", createRequisitionResponse?.data?.message)

        if (data?.files?.length === 0) {
          handleReset();
          setIsCreateLoading(false)
        }

        // attachment creations --
        if ((requisitionData?.id) && (data?.files?.length > 0) && !isSendForApproval) {
          try {
            const formData = new FormData();
            for (let i = 0; i < data?.files?.length; i++) {
              formData.append('files', data?.files[i]);
            }
            formData.append('requisitionId', requisitionData?.id)

            const createAttachemntResponse = await requisitionAPI.post(API.CREATE_REQUISITION_ATTACHMENT__URL, formData)


            notifySuccess("Attachment: ", createAttachemntResponse?.data?.message)
            handleReset();

            setIsCreateLoading(false)
          } catch (error) {
            setIsCreateLoading(false)
            axiosErrorHandler(error)
          }
        }
        
        gotoDashBoard()
      } catch (error) {
        setIsCreateLoading(false)
        axiosErrorHandler(error)
      }
    }
  }

  // reset form
  function handleReset() {
    reset({
      approvedBy: "",
      notifyTo: null,
      files: null,
      totalAmountCurrency: currencyDropdownData?.data?.[0]?.code,
    });
  }

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'requisitionDetails'
  });

  // other functions
  const watchRequisitionDetails = watch('requisitionDetails');

  function getTotalAmount() {
    const totalAmount = watchRequisitionDetails?.reduce((amount, requisitionList) => {
      const numericValue = Number(requisitionList?.amount);
      const totalAmount = isNaN(numericValue) ? amount : amount + numericValue
      return totalAmount;
    }, 0);

    return totalAmount ?? 0;
  }

  return (
    <div ref={createUpdateCardHeaderRef} className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)} encType={"multipart/form-data"}>
          <div className="row p-0 m-0">
            {/* requisition code field */}
            <div className="col-xs-12 col-lg-6">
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
            </div>
            {
              formFields?.map((formField) => (
                <div
                  key={formField?.name}
                  className={formField?.name === 'attachment' ? 'col-xs-12' : 'col-xs-12 col-lg-6'}>
                  <div className="">
                    {((formField?.name === 'approvedBy') ||
                      (formField?.name === 'notifyTo')) ?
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
                                className='fs-5'
                                placeholder={`Select ${formField?.label}`}
                                closeMenuOnSelect={false}
                                isMulti={formField?.name === 'approvedBy' ? false : true}
                                options={formField?.options}
                                {...field}
                              />
                            )}
                          />
                          {errors?.[formField?.name] && (
                            <p className="text-danger m-0">Please Select User</p>
                          )}
                        </div>
                      </div>
                      :
                      formField?.name === 'attachment' ?
                        <div
                          className="form-group mb-3 row mb-3"
                          style={{
                            isolation: 'isolate',
                          }}
                        >
                          <label
                            className="col-lg-2 col-form-label mt-0"
                            htmlFor={formField?.name}>
                            {formField?.label}
                            <span className="text-danger">&nbsp;*</span>
                          </label>

                          <div className="col-lg-10 overflow-hidden">
                            <CustomAttachment
                              control={control}
                              multiple={true}
                              lenghtInfo={`(Width: 250px X Height: 250px)`}
                              aspectRatioInfo={'100/100'}
                              registerName={'files'}
                              registerpath={(v) =>
                                setValue(`files.path`, v?.path)
                              }
                              savedFiles={requisitionData?.requisitionAttachments}
                            />
                          </div>
                        </div>
                        :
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
                        />}
                  </div>
                </div>
              ))
            }
          </div>

          <div className="row mx-0 ">
            {/* ----- start approver remarks ----- */}
            {/* approval list table */}
            {
              (isEditing && requisitionData?.requisitionApproverRemarks?.length > 0)
                ? <Fragment>
                  <h5 className='mt-5'># Remarks List</h5>
                  <CommonTable
                    headings={headings}
                    data={requisitionData?.requisitionApproverRemarks}
                    page={0}
                    size={0}
                  />
                </Fragment> : null
            }
            {/* ----- end approver remarks ----- */}

            {/* ----- start requisition details table ----- */}
            <h5 className='mt-2'># Requistion Details</h5>
            <Table
              responsive
              className='table m-0 p-0 table-borderless table-responsive overflow-auto responsive'
            >
              <thead className='thead-primary'>
                <tr className='bg-primary'>
                  <th>SL</th>
                  <th>Item Description</th>
                  <th>Amount</th>
                  <th style={{ width: '200px' }}>Currency</th>
                  <th className='text-center' style={{ width: '100px' }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {fields.map((item, index) => {
                  return (
                    <tr key={item.id} >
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
                          control={control}
                          type={'text'}
                          name={`requisitionDetails.${index}.itemDescription`}
                          errors={errors}
                        />

                        {errors?.requisitionDetails && (
                          <div
                            className="text-danger">
                            {
                              errors?.requisitionDetails[index]
                                ?.itemDescription?.message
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
                        />

                        {errors?.requisitionDetails && (
                          <div
                            className="text-danger">
                            {
                              errors?.requisitionDetails[index]
                                ?.amount?.message
                            }
                          </div>
                        )}
                      </td>

                      {/* currency */}
                      <td style={{ width: '200px' }}>
                        {/* <CommonInputFields
                          control={control}
                          type={'dropdown'}
                          name={`requisitionDetails.${index}.currencyInformationId`}
                          placeholder={'Select Currency'}
                          options={currencyDropdownData?.data}
                          dataLabel='code'
                          dataValue='code'
                          disabled={false}
                          errors={errors}
                        /> */}
                        <input
                          className='form-control'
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
                          type='hidden'
                        />
                      </td>

                      <td
                        style={{ width: '100px' }}
                      >
                        <div
                          className={"d-flex justify-content-center align-items-center gap-2"}
                          style={{
                            transform: 'translateY(-10px)'
                          }}
                        >
                          <button
                            type='button'
                            className='bg-white'
                            disabled={fields.length < 2}
                            onClick={() => remove(index)}
                          >
                            <MdRemoveCircle
                              style={{
                                fontSize: '30px',
                                color: fields.length < 2 ? 'gray' : 'red'
                              }}
                            />
                          </button>

                          <button
                            type='button'
                            className='bg-white'
                            onClick={() => {
                              append({
                                itemDescription: "",
                                amount: 0,
                                currencyInformationId: currencyDropdownData?.data?.[0]?.id
                              });
                            }}
                          >
                            <MdAddCircle
                              style={{
                                width: '30px',
                                height: '30px',
                                color: 'green'

                              }}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {/* total amount row */}
                <tr className='item-center'>
                  {/* total amount title */}
                  <td colSpan={2} className='text-end'>
                    <p className='fs-4 fw-medium p-1'>Total Amount:</p>
                  </td>

                  {/* total amount */}
                  <td>
                    <CommonInputFields
                      errors={errors}
                      type={'number'}
                      name={`totalAmount`}
                      control={control}
                      disabled={true}
                      value={getTotalAmount()}
                    />
                  </td>

                  {/* total amount currency */}
                  <td>
                    {/* <CommonInputFields
                      control={control}
                      type={'dropdown'}
                      name={`totalAmountCurrency`}
                      options={currencyDropdownData?.data}
                      dataLabel='code'
                      dataValue='code'
                      disabled={true}
                      errors={errors}
                    /> */}
                    <input
                      className='form-control'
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

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={isCreateLoading}
              >
                {"Clear"}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={isCreateLoading}
                onClick={() => setIsSendForApproval(false)}
              >
                {isEditing ? "Update" : "Submit"}
              </button>

              <button
                type='submit'
                className="btn btn-primary mt-2"
                disabled={isCreateLoading}
                onClick={() => setIsSendForApproval(true)}
              >
                {"Send For Approval"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}