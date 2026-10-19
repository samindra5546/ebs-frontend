// External
import { Fragment, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import { yupResolver } from '@hookform/resolvers/yup';

// Shared / accounting
import RichTextEditorController from '@/common/components/FormComponents/RichTextEditorController';
import { RequisitionComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { formatDateWithTime12H } from '@/utilities/dateFormatter';
import { getActiveBranch } from '@/utilities/localStorage';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import Loading from '@accounting/components/common/Loading';
import RequisitionPreviewFiles from '@requisition/components/common/RequisitionPreviewFiles';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { allowOnlyIntegerNumber } from '@accounting/utils/commonFunc';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// Requisition-internal
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';
import usePut from '@requisition/hooks/usePut';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '@requisition/utils/routePathName';
import RequisitionSchema from '@requisition/validation/requisition-schema';

const headings = [
  {
    label: 'Review Date',
    // className: 'w-33',
    key: 'createdDate',
    render: (value) => formatDateWithTime12H(value)
  },
  { label: 'Name', className: '', key: 'approverName' },
  { label: 'Mail', className: '', key: 'approverMail' },
  { label: 'Remarks', className: '', key: 'approverRemarks' },
  { label: 'Status', className: '', key: 'approverStatusName' }
];

// const approversHeadings = [
//   { label: 'Approver Name', className: 'w-33', key: 'approverName' },
//   { label: 'Approver Mail', className: 'w-33', key: 'approverMail' },
//   { label: 'Approval Status', className: 'w-33', key: 'approverStatusName' }
// ];

// Header fields the approver sees read-only, besides `formFields`.
const APPROVAL_EXTRA_FIELDS = [
  { name: 'partnerTypeName', label: 'Payment For' },
  { name: 'partnerName', label: 'Partner' },
  { name: 'requisitionRefName', label: 'Purchase Reference' },
  { name: 'advancePurposeName', label: 'Advance Purpose' }
];

const hasDisplayValue = (value) =>
  value !== undefined && value !== null && String(value).trim() !== '';

// main component
export default function RequisitionApprovalCreate({
  formFields,
  requisitionId,
  requisitionData,
  approversList,
  notifyToList,
  isDataLoading
}) {
  /**
   * Currency follows the ACTIVE BRANCH, not a hardcoded BDT / id 1.
   *
   * `getActiveBranch()` rather than `useBranchContext()`: BranchProvider wraps
   * only the header/sidebar in NavigationPanels, not the routed page tree.
   * Same source the create/update form uses, so all three screens agree.
   *
   * NOTE the id is a GUID - the requisition service types
   * RequisitionDetailAddDto.currencyInformationId as `string uuid`, so the
   * literal `1` this replaced was an integer going into a uuid field.
   */
  const activeBranch = getActiveBranch();
  const branchCurrencyId = activeBranch?.currencyId ?? null;
  const branchCurrencyCode = activeBranch?.currencyCode ?? '';

  const { hasPermission: hasStatusUpdatePermission } = useAccessPermission(
    RequisitionComponentCode.UpdateStatus
  );

  const createUpdateCardHeaderRef = useRef(null);
  const { userData } = useUserContext();
  const { id: userId } = userData ?? '';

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

  // const selectedNotifyList = requisitionData?.notifyTo?.split(',');
  const _selectedNotifyList = notifyToList?.filter((user) => {
    // if (selectedNotifyList?.includes(user?.email)) {
    //   return user;
    // }

    if (
      requisitionData?.requisitionNotifiers?.some(
        (ap) => ap?.notifierId === user?.id
      )
    ) {
      return user;
    }
  });

  const selectedApprovedByList = approversList?.filter((user) => {
    if (
      requisitionData?.requisitionApproverRemarks?.some(
        (ap) => ap?.approverId === user?.id
      )
    ) {
      return user;
    }
  });

  const selectedRequisitionDetails = requisitionData?.requisitionDetails.map(
    (item) => {
      return item;
    }
  );

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo: _selectedNotifyList,
    approvedBy: selectedApprovedByList,
    requisitionDetails: selectedRequisitionDetails
  };

  const { data: requisitionDropdownUnit } = useGET({
    apiEndpoint: `${API.DROPDOWN_FOR_UNIT}`
  });

  // form hook
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: isEditing
      ? _requisitionData
      : {
          requisitionDate: formatDate(new Date()),
          approverRemarks: '',
          remarks: '',
          subject: '',
          department: '',
          requisitionDetails: [
            {
              itemDescription: '',
              quantity: '',
              unit: '',
              unitPrice: '',
              amount: 0,
              currencyInformationId: branchCurrencyId
            }
          ],
          totalAmountCurrency: branchCurrencyCode
        },
    values: isEditing
      ? _requisitionData
      : {
          requisitionDetails: [
            {
              itemDescription: '',
              quantity: '',
              unit: '',
              unitPrice: '',
              amount: 0,
              currencyInformationId: branchCurrencyId
            }
          ],
          totalAmountCurrency: branchCurrencyCode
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

    const approverRemarksID = data?.requisitionApproverRemarks?.filter(
      (item) => item?.approverId === userId
    )[0]?.id;

    // console.log(approverRemarksID);
    if (approverRemarksID) {
      try {
        const userInputData = {
          requisitionId: data?.id,
          status: approvalStatus,
          remarks: data?.approverRemarks || 'Approved',
          id: approverRemarksID
        };

        await submitApprovalStatus(userInputData);

        if (approvalStatus === 3) {
          notifySuccess('Requisition is Rejected');
        } else if (approvalStatus === 4) {
          notifySuccess('Requisition is successfully Sent Back');
        } else {
          notifySuccess('Requisition is successfully Approved');
        }

        handleReset();
        setIsCreateLoading(false);
        navigate(REQUISITION_DASHBOARD__ROUTE_PATH);
      } catch (error) {
        setIsCreateLoading(false);
        errorMessageHandler(error);
      }
    } else notifyError('You are not a valid approver!');
  }

  /**
   * PUT through the module's usePut instead of a bare requisitionAPI call.
   *
   * `mutateAsync`, not `mutate`: the caller awaits this and then branches its
   * success message on `approvalStatus` before resetting and navigating, so the
   * sequencing has to stay at the call site. `onError` is a deliberate no-op
   * for the same reason - the caller's own catch already reports and clears its
   * loading flag, and letting the hook report too would show two errors.
   */
  const { mutateAsync: submitApprovalStatus } = usePut({
    endpoint: API.APPROVE_STATUS_REQUISITION__URL,
    onError: () => {}
  });

  // reset form
  function handleReset() {
    reset({
      approvedBy: '',
      notifyTo: null,
      files: null,
      totalAmountCurrency: branchCurrencyCode,
      requisitionDetails: [
        {
          itemDescription: '',
          quantity: '',
          unit: '',
          unitPrice: '',
          amount: '',
          currencyInformationId: branchCurrencyId
        }
      ]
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

  function getItemCost(index) {
    const quantity = Number(watchRequisitionDetails[index]?.quantity ?? 0);
    const unitPrice = Number(watchRequisitionDetails[index]?.unitPrice ?? 0);
    const amount = quantity * unitPrice;
    setValue(`requisitionDetails[${index}].amount`, amount ?? 0);
    return amount ?? 0;
  }

  function isAccessibleForStatus() {
    const { requisitionApproverRemarks } = requisitionData ?? {};

    const currentApprover = requisitionApproverRemarks?.find(
      (item) => item?.approverId === userId
    );

    if (currentApprover?.approverStatus === 1) {
      return false;
    }

    return true;
  }

  return (
    <div ref={createUpdateCardHeaderRef} className="card-body">
      {isDataLoading ? (
        <Loading />
      ) : (
        <div className="form-validation">
          <form
            onSubmit={handleSubmit(onSubmit)}
            encType={'multipart/form-data'}>
            <div className="row p-0 m-0">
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
                          className="col-lg-4 col-form-label mt-0 text-end pe-0 text-break"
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
                                isMulti={true}
                                options={formField?.options}
                                isDisabled={true}
                                {...field}
                              />
                            )}
                          />
                          {errors?.[formField?.name] && (
                            <p className="text-danger m-0">
                              Please Select User
                            </p>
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
                          <div className="form-group row">
                            <label
                              className="col-lg-2 col-form-label text-end pe-0 text-break"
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
                              className="col-lg-2 col-form-label text-end pe-0 text-break"
                              htmlFor={formField?.name}>
                              Details
                            </label>
                            <div className="col-xl-10">
                              <RichTextEditorController
                                control={control}
                                name={formField?.name}
                                isReadOnly
                                // The requester's `remarks`, authored in Jodit
                                // and stored verbatim by the API. Safe to
                                // sanitise here: the approval payload submits
                                // `approverRemarks`, never this field.
                                sanitizeValue
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : formField?.name === 'attachment' ? (
                      <div
                        className={`form-group mb-3 row mb-3 ${requisitionData?.requisitionAttachments?.length > 0 ? 'd-block' : 'd-none'}`}
                        style={{
                          isolation: 'isolate'
                        }}>
                        <label
                          className="col-lg-2 col-form-label mt-0 text-end pe-0 text-break"
                          htmlFor={formField?.name}>
                          {formField?.label}
                        </label>

                        <div className="col-lg-10 overflow-hidden">
                          {/* previews_files */}
                          <RequisitionPreviewFiles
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

              {/* Read-only, like every other field on this screen: shown only
                  when the requisition has them (Payment For / Partner for
                  Advance and Payment, Purchase Reference when linked, Advance
                  Purpose for Advance). They read the display names the GET
                  response already carries, so nothing is submitted for them. */}
              {APPROVAL_EXTRA_FIELDS.filter(({ name }) =>
                hasDisplayValue(requisitionData?.[name])
              ).map(({ name, label }) => (
                <div key={name} className="col-xs-12 col-lg-6">
                  <CommonInputFields
                    control={control}
                    type="text"
                    name={name}
                    label={label}
                    disabled
                    errors={errors}
                  />
                </div>
              ))}
            </div>

            <div className="row mx-0 ">
              {/* ----- start requisition details table ----- */}
              <div
                className={`${requisitionData?.requisitionDetails?.length > 0 ? 'd-block' : 'd-none'}`}>
                <h5 className="mt-2"># Requisition Details</h5>
                <Table
                  responsive
                  className="table m-0 p-0 table-borderless table-responsive overflow-auto responsive mb-5">
                  <thead className="thead-primary">
                    <tr className="bg-primary">
                      <th>SL</th>
                      <th>Item Description</th>
                      <th style={{ width: '150px' }}>Quantity</th>
                      <th style={{ width: '120px' }}>Unit</th>
                      <th style={{ width: '180px' }}>Unit Price</th>
                      <th style={{ width: '200px' }}>Total Price</th>
                      <th style={{ width: '180px' }}>Currency</th>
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
                                  errors?.requisitionDetails[index]
                                    ?.itemDescription?.message
                                }
                              </div>
                            )}
                          </td>

                          {/* quantity */}
                          <td className="">
                            <CommonInputFields
                              control={control}
                              type={'number'}
                              name={`requisitionDetails.${index}.quantity`}
                              errors={errors}
                              onKeyPress={allowOnlyIntegerNumber}
                              // onChangeCustom={fnFixTwoDecimal}
                              disabled={true}
                            />

                            {errors?.requisitionDetails && (
                              <div className="text-danger">
                                {
                                  errors?.requisitionDetails[index]?.quantity
                                    ?.message
                                }
                              </div>
                            )}
                          </td>

                          {/* unit */}
                          <td className="">
                            <CommonInputFields
                              control={control}
                              type={'dropdown'}
                              name={`requisitionDetails.${index}.unit`}
                              errors={errors}
                              options={requisitionDropdownUnit?.data}
                              dataLabel="name"
                              dataValue="name"
                              placeholder="Select"
                              disabled={true}
                            />

                            {errors?.requisitionDetails && (
                              <div className="text-danger">
                                {
                                  errors?.requisitionDetails[index]?.unit
                                    ?.message
                                }
                              </div>
                            )}
                          </td>

                          {/* unit cost */}
                          <td className="">
                            <CommonInputFields
                              control={control}
                              type={'text'}
                              name={`requisitionDetails.${index}.unitPrice`}
                              errors={errors}
                              onKeyPress={allowOnlyIntegerNumber}
                              // onChangeCustom={fnFixTwoDecimal}
                              disabled={true}
                              value={amountFormatter(
                                getValues(
                                  `requisitionDetails.${index}.unitPrice`
                                )
                              )}
                            />

                            {errors?.requisitionDetails && (
                              <div className="text-danger">
                                {
                                  errors?.requisitionDetails[index]?.unitPrice
                                    ?.message
                                }
                              </div>
                            )}
                          </td>

                          {/* amount */}
                          <td className="">
                            <CommonInputFields
                              control={control}
                              type={'text'}
                              name={`requisitionDetails.${index}.amount`}
                              errors={errors}
                              onKeyPress={allowOnlyIntegerNumber}
                              disabled={true}
                              value={amountFormatter(
                                getValues(`requisitionDetails.${index}.amount`)
                              )}
                            />

                            {errors?.requisitionDetails && (
                              <div className="text-danger">
                                {
                                  errors?.requisitionDetails[index]?.amount
                                    ?.message
                                }
                              </div>
                            )}
                          </td>

                          {/* currency */}
                          <td style={{ width: '200px' }}>
                            <input
                              className="form-control"
                              type="text"
                              disabled
                              value={branchCurrencyCode}
                              style={{
                                transform: 'translateY(-8px)'
                              }}
                            />
                          </td>
                        </tr>
                      );
                    })}
                    {/* total amount row */}
                    <tr className="item-center">
                      {/*
                      Column bookkeeping. 7 columns in the head (SL, Item
                      Description, Quantity, Unit, Unit Price, Total Price,
                      Currency) and 7 cells per body row - this screen is
                      read-only, so unlike the create/update table there is
                      no trailing action cell. The total row must account
                      for 7 as well:
                      span 5 (SL..Unit Price) + amount + currency
                      The leading span was 4, one short, so the amount
                      rendered under Unit Price and the currency under
                      Total Price. Same bug as
                      RequisitionDetailsTotalRow.jsx had.
                      */}
                      {/* total amount title */}
                      <td colSpan={5} className="text-end">
                        <p className="fs-4 fw-medium p-1">Grand Total:</p>
                      </td>

                      {/* total amount */}
                      <td>
                        <CommonInputFields
                          errors={errors}
                          type={'text'}
                          name={`totalAmount`}
                          control={control}
                          disabled={true}
                          value={amountFormatter(getTotalAmount()?.toFixed(2))}
                        />
                      </td>

                      {/* total amount currency */}
                      <td>
                        <input
                          className="form-control"
                          type="text"
                          disabled
                          value={branchCurrencyCode}
                          style={{
                            transform: 'translateY(-8px)'
                          }}
                        />
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </div>
              {/* ----- end requisition details table ----- */}

              {/* ----------------- approval list table -----------------*/}
              {/* {requisitionData?.requisitionApproverRemarks?.length > 0 ? (
              <Fragment>
                <h5 className="mt-5"># Requisition Approvers Details</h5>
                <CommonTable
                  headings={approversHeadings}
                  data={requisitionData?.requisitionApproverRemarks}
                  page={0}
                  size={0}
                />
              </Fragment>
            ) : null} */}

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

              <div className="col-12 my-5">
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

              {hasStatusUpdatePermission && (
                <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                  <button
                    type="submit"
                    className="btn btn-danger mt-2"
                    disabled={isCreateLoading || isAccessibleForStatus()}
                    onClick={() => setApprovalStatus(status_code?.rejected)}>
                    {'Reject'}
                  </button>

                  <button
                    type="submit"
                    className="btn btn-secondary mt-2"
                    disabled={isCreateLoading || isAccessibleForStatus()}
                    onClick={() => setApprovalStatus(status_code?.sendBack)}>
                    {'Send Back'}
                  </button>

                  <button
                    type="submit"
                    className="btn btn-success mt-2"
                    disabled={isCreateLoading || isAccessibleForStatus()}
                    onClick={() => setApprovalStatus(status_code?.approved)}>
                    {'Approve'}
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

