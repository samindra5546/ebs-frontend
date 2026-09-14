// External
import { Fragment, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { yupResolver } from '@hookform/resolvers/yup';
import pdfMake from 'pdfmake/build/pdfmake.js';

// Shared / accounting
import { formatDateWithTime12H } from '@/utilities/dateFormatter';
import { getActiveBranch } from '@/utilities/localStorage';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import Loading from '@accounting/components/common/Loading';
import RequisitionPreviewFiles from '@requisition/components/common/RequisitionPreviewFiles';
import {
  allowOnlyIntegerNumber,
  getFormattedFileName
} from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// Requisition-internal
import getDefinition, {
  convertToString
} from '@requisition/helpers/pdfDocumentDefinition';
import RequisitionSchema from '@requisition/validation/requisition-schema';
import sanitizeRichText from '@/shared/utils/sanitizeRichText';
import styles from './itemDescription.module.css';

// pdfMake font table, wired up at module load
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
pdfMake.vfs = vfs_fonts;

pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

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

function RequisitionView({
  formFields,
  requisitionId,
  requisitionData,
  approverList,
  notifyToList,
  isDataLoading
}) {
  /**
   * Currency follows the ACTIVE BRANCH, not a hardcoded BDT / id 1.
   *
   * `getActiveBranch()` rather than `useBranchContext()`: BranchProvider wraps
   * only the header/sidebar in NavigationPanels, not the routed page tree.
   * Same source the create/update and approval screens use, so all three agree.
   *
   * NOTE the id is a GUID - the requisition service types
   * RequisitionDetailAddDto.currencyInformationId as `string uuid`, so the
   * literal `1` this replaced was an integer going into a uuid field.
   */
  const activeBranch = getActiveBranch();
  const branchCurrencyId = activeBranch?.currencyId ?? null;
  const branchCurrencyCode = activeBranch?.currencyCode ?? '';

  const createUpdateCardHeaderRef = useRef(null);

  const [isEditing] = useState(requisitionId ? true : false);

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

  const selectedApprovedByList = approverList?.filter((user) => {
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
    notifyTo: convertToString(_selectedNotifyList),
    approvedBy: convertToString(selectedApprovedByList),
    requisitionDetails: selectedRequisitionDetails
  };

  // form hook
  const {
    register,
    control,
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
              unit: '',
              quantity: '',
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
              unit: '',
              quantity: '',
              unitPrice: '',
              amount: 0,
              currencyInformationId: branchCurrencyId
            }
          ],
          totalAmountCurrency: branchCurrencyCode
        }
  });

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

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  return (
    <div ref={createUpdateCardHeaderRef} className="card-body">
      {isDataLoading ? (
        <Loading />
      ) : (
        <>
          <div className="d-flex justify-content-end p-3 gap-2">
            <CommonTooltip text={'Print'}>
              <button
                onClick={
                  () =>
                    printPDFprint(
                      getDefinition(_requisitionData),
                      `Requisition Details_${_requisitionData.requisitionCode ?? ''}`
                    )
                  // console.log('Working')
                }
                className={`btn btn-success shadow sharp me-1`}
                // disabled={isLoading || ledgerDataLoading}
              >
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>
            <CommonTooltip text={'PDF'}>
              <button
                onClick={
                  () =>
                    printPDF(
                      getDefinition(_requisitionData),
                      `Requisition Details_${_requisitionData.requisitionCode ?? ''}`
                    )
                  // console.log('Working')
                }
                className={`btn btn-success shadow sharp me-1`}
                // disabled={isLoading || ledgerDataLoading}
              >
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>
          </div>
          <div className="form-validation">
            <form>
              <div className="row p-0 m-0">
                {formFields?.map((formField) => (
                  <div
                    key={formField?.name}
                    className={
                      formField?.name === 'attachment' ||
                      formField?.name === 'subject' ||
                      // formField?.name === 'approvedBy' ||
                      // formField?.name === 'notifyTo' ||
                      formField?.name === 'remarks'
                        ? 'col-xs-12'
                        : 'col-xs-12 col-lg-6'
                    }>
                    <div className="">
                      {formField?.name === 'approvedBy' ||
                      formField?.name === 'notifyTo' ? (
                        <div className="form-group mb-3 row mb-3">
                          <label
                            className="col-lg-4 col-form-label mt-0 fs-5 text-end pe-0 text-break"
                            htmlFor={formField?.name}>
                            {formField?.label}

                            <span className="text-danger">&nbsp;*</span>
                          </label>

                          <div className="col-lg-8">
                            {/* <Controller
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
                          <p className="text-danger m-0">Please Select User</p>
                        )} */}

                            <textarea
                              type="text"
                              disabled
                              className="form-control"
                              id="val-subject"
                              name="val-subject"
                              placeholder="Specify Subject"
                              {...register(formField?.name)}
                            />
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
                                className="col-lg-2 col-form-label fs-5 text-end pe-0 text-break"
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
                                className="col-lg-2 col-form-label fs-5 text-end pe-0 text-break"
                                htmlFor={formField?.name}>
                                Details
                              </label>
                              <div className="col-xl-10">
                                {/* <RichTextEditorController
                              control={control}
                              name={formField?.name}
                              isReadOnly
                            /> */}
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: sanitizeRichText(
                                      getValues(formField?.name)
                                    )
                                  }}
                                  className="p-3"
                                  style={{
                                    border: '1px solid #9568ff',
                                    borderRadius: '0.625rem',
                                    backgroundColor: '#e9ecef'
                                  }}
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
              </div>

              <div className={'row mx-0'}>
                {/* ----- start requisition details table ----- */}
                <div
                  className={`${requisitionData?.requisitionDetails?.length > 0 ? 'd-block' : 'd-none'}`}>
                  <h5 className="mt-2"># Requisition Details</h5>
                  <Table
                    responsive
                    className={`table m-0 p-0 table-borderless table-responsive overflow-auto responsive mb-5`}>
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
                                maxWidth: '2rem',
                                whiteSpace: 'nowrap',
                                marginTop: '-20px'
                                // transform: 'translateY(-8px)'
                              }}>
                              {index + 1}
                            </td>

                            {/* item description */}
                            <td>
                              {/* <CommonInputFields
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
                          )} */}
                              <div
                                className={`${styles['__custom-form-control']}`}>
                                {getValues(
                                  `requisitionDetails.${index}.itemDescription`
                                )?.length > 50 ? (
                                  <div
                                    className={`${styles['change-opacity']}`}>
                                    {getValues(
                                      `requisitionDetails.${index}.itemDescription`
                                    )?.substring(0, 80) + '. . .'}
                                    <div
                                      className={`${styles['subject-tooltip']}`}>
                                      <span>
                                        {getValues(
                                          `requisitionDetails.${index}.itemDescription`
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  getValues(
                                    `requisitionDetails.${index}.itemDescription`
                                  )
                                )}
                              </div>
                            </td>

                            {/* quantity */}
                            <td className="">
                              {/* <CommonInputFields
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
                          )} */}
                              <div
                                className={`${styles['__custom-form-control']}`}
                                style={{ textAlign: 'right' }}>
                                {getValues(
                                  `requisitionDetails.${index}.quantity`
                                )?.toFixed(2)}
                              </div>
                            </td>

                            {/* unit */}
                            <td className="">
                              <div
                                className={`${styles['__custom-form-control']}`}
                                style={{ textAlign: 'right' }}>
                                {getValues(`requisitionDetails.${index}.unit`)}
                              </div>
                            </td>

                            {/* unit cost */}
                            <td className="">
                              {/* <CommonInputFields
                            control={control}
                            type={'number'}
                            name={`requisitionDetails.${index}.unitPrice`}
                            errors={errors}
                            onKeyPress={allowOnlyIntegerNumber}
                            // onChangeCustom={fnFixTwoDecimal}
                            disabled={true}
                          />

                          {errors?.requisitionDetails && (
                            <div className="text-danger">
                              {
                                errors?.requisitionDetails[index]?.unitPrice
                                  ?.message
                              }
                            </div>
                          )} */}
                              <div
                                className={`${styles['__custom-form-control']}`}
                                style={{ textAlign: 'right' }}>
                                {amountFormatter(
                                  getValues(
                                    `requisitionDetails.${index}.unitPrice`
                                  )?.toFixed(2)
                                )}
                              </div>
                            </td>

                            {/* amount */}
                            <td className="">
                              {/* <CommonInputFields
                            control={control}
                            type={'number'}
                            name={`requisitionDetails.${index}.amount`}
                            errors={errors}
                            onKeyPress={allowOnlyIntegerNumber}
                            disabled={true}
                            // value = {getItemCost(index)}
                          />

                          {errors?.requisitionDetails && (
                            <div className="text-danger">
                              {
                                errors?.requisitionDetails[index]?.amount
                                  ?.message
                              }
                            </div>
                          )} */}
                              <div
                                className={`${styles['__custom-form-control']}`}
                                style={{ textAlign: 'right' }}>
                                {amountFormatter(
                                  getValues(
                                    `requisitionDetails.${index}.amount`
                                  )?.toFixed(2)
                                )}
                              </div>
                            </td>

                            {/* currency */}
                            <td style={{ width: '200px' }}>
                              {/* <input
                            className="form-control"
                            type="text"
                            disabled
                            value={branchCurrencyCode}
                            style={{
                              transform: 'translateY(-8px)'
                            }}
                          /> */}
                              <div
                                className={`${styles['__custom-form-control']}`}>
                                BDT
                              </div>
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
                            value={amountFormatter(
                              getTotalAmount()?.toFixed(2)
                            )}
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
                {requisitionData?.requisitionApproverRemarks?.length > 0 ? (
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
                {/* ----- end approver remarks ----- */}
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

export default RequisitionView;

