import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import { validateNumber } from '../../../../../../utilities/validationUtils';
import { getPassengerType } from '../../../../../helpers/utilities';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const BusinessETicketModal = ({
  open = false,
  handleClose = console.log,
  isLoading = false,
  ticket = {}
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInvoiceTypeId, setSelectedInvoiceTypeId] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const segregateChildType =
    ticket?.eTicketHistoryFareDetails?.some((pax) => pax.type === 'CHD') &&
    ticket?.eTicketHistoryFareDetails?.some((pax) => pax.type === 'CNN');

  const totalAdjustmentAmountsLength = ticket?.totalAdjustmentAmounts?.length;

  const totalAdjustmentAmounts = ticket?.totalAdjustmentAmounts?.sort(
    (a, b) => a?.id - b?.id
  );

  const linkStyle = {
    textDecoration: 'underline',
    textUnderlineOffset: '2px'
  };

  const price_updating_schema = yup.object().shape({
    paymentMethodId: validateNumber()
      .typeError()
      .required('Payment Method is required.')
  });

  const price_saving_schema = yup.object().shape({
    paymentMethodId: validateNumber()
      .typeError()
      .required('Payment Method is required.')
  });

  // hook form
  const { handleSubmit, formState: {errors}, register, control, reset, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      isUpdating ? price_updating_schema : price_saving_schema
    ),
    defaultValues: {
      basePurchasePrice: '',
      taxPurchasePrice: '',
      exemptAITTax: '',
      paymentMethodId: ''
    },
    values: {
      basePurchasePrice: 54,
      taxPurchasePrice: 55,
      exemptAITTax: 2
    }
  });

  const handleOnSubmit = (data) => {
    console.log('data');
  };

  const commonInputFieldStyles = {
    width: 'fit-content',
    minWidth: 'min-content'
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="edit-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title
          id="edit-eticker-preview-modal"
          className="d-flex justify-content-between w-100 align-items-center me-5 gap-3">
          <span>Fare Details (Pax Type Wise)</span>
          <button
            className={`btn btn-sm ${!isUpdating ? 'btn-secondary' : 'btn-dark'}`}
            type="button"
            onClick={() => {
              setIsUpdating((prevState) => !prevState);
            }}>
            Modify Purchase
          </button>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 passenger-info-edit">
        {isLoading ? (
          <CustomLoading />
        ) : (
          <form onSubmit={handleSubmit(handleOnSubmit)}>
            <div className="py-2 px-3">
              <div className=" table-responsive">
                <table className="table table-borderless table-information">
                  <tbody>
                    <tr className="title">
                      <td>SL</td>
                      <td>Type</td>
                      <td>Person</td>
                      <td className="text-end" style={{ width: '110px' }}>
                        Purchase Base
                      </td>
                      <td className="text-end" style={{ width: '110px' }}>
                        Purchase Tax
                      </td>
                      <td className="text-end" style={{ width: '110px' }}>
                        Exempt Tax
                      </td>
                      <td className="text-end">Base Fare</td>
                      <td className="text-end">Tax</td>
                      <td className="text-end">AIT &nbsp;</td>
                      <td className="text-end" colSpan={2}>
                        Total
                      </td>
                    </tr>

                    {/* only test purpose */}
                    <tr className="">
                      <td>{1}</td>
                      <td>adult</td>
                      <td>{1}</td>
                      <td>
                        <input
                          className="form-control text-end sm-table-cell-h"
                          placeholder={'Enter Purchase Base Price'}
                          readOnly={!isUpdating}
                          {...register('basePurchasePrice')}
                          name="basePurchasePrice"
                          type="number"
                        />
                      </td>
                      <td>
                        <input
                          className="form-control text-end sm-table-cell-h"
                          placeholder={'Enter Purchase Base Price'}
                          readOnly={!isUpdating}
                          {...register('taxPurchasePrice')}
                          name="basePurchasePrice"
                          type="number"
                        />
                      </td>
                      <td>
                        <input
                          className="form-control text-end sm-table-cell-h"
                          placeholder={'Enter Purchase Base Price'}
                          readOnly={!isUpdating}
                          {...register('taxPurchasePrice')}
                          name="basePurchasePrice"
                          type="number"
                        />
                      </td>
                      <td className="text-end">
                        {100?.toLocaleString('en-IN') ?? 0}
                      </td>
                      <td className="text-end">
                        {100?.toLocaleString('en-IN') ?? 0}
                      </td>
                      <td className="text-end">
                        {10?.toLocaleString('en-IN') ?? 0} &nbsp;
                      </td>
                      <td className="text-end" colSpan={2}>
                        {30?.toLocaleString('en-IN') ?? 0}
                      </td>
                    </tr>

                    {ticket?.eTicketHistoryFareDetails?.map((fare, index) => {
                      return (
                        <tr className="" key={index + 1}>
                          <td>{index + 1}</td>
                          <td>
                            {getPassengerType(fare?.type, segregateChildType)}
                          </td>
                          <td>{fare?.count || 1}</td>
                          <td className="text-end">
                            {fare?.baseSellingPrice?.toLocaleString('en-IN') ??
                              0}
                          </td>
                          <td className="text-end">
                            {fare?.baseSellingPrice?.toLocaleString('en-IN') ??
                              0}
                          </td>
                          <td className="text-end">
                            {fare?.baseSellingPrice?.toLocaleString('en-IN') ??
                              0}
                          </td>
                          <td className="text-end">
                            {fare?.taxSellingPrice?.toLocaleString('en-IN') ??
                              0}
                          </td>
                          <td className="text-end">
                            {fare?.ait?.toLocaleString('en-IN') ?? 0} &nbsp;
                          </td>
                          <td className="text-end" colSpan={2}>
                            {fare?.totalAmount?.toLocaleString('en-IN') ?? 0}
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="">
                      <td colSpan={9}></td>
                      <td className="title">Air Fare</td>
                      <td className="title text-end">
                        {ticket?.totalGrossSellingPrice?.toLocaleString(
                          'en-IN'
                        ) ?? 1500}
                      </td>
                    </tr>

                    <tr className="">
                      <td colSpan={9}></td>
                      <td>Discount (-)</td>
                      <td className="text-end">
                        {ticket?.totalDiscountAmount?.toLocaleString('en-IN') ??
                          0}
                      </td>
                    </tr>
                    <tr className="">
                      <td colSpan={9}></td>
                      <td>Addons Charge</td>
                      <td className="text-end">
                        {ticket?.totalCouponAmount?.toLocaleString('en-IN') ??
                          0}
                      </td>
                    </tr>
                    <tr className="">
                      <td colSpan={9}></td>
                      <td>Ancillary Charge</td>
                      <td className="text-end">
                        {ticket?.totalSpecialCouponAmount?.toLocaleString(
                          'en-IN'
                        ) ?? 0}
                      </td>
                    </tr>
                    <tr className="">
                      <td colSpan={9}></td>
                      <td>Insurance</td>
                      <td className="text-end">
                        {ticket?.totalPerkCouponAmount?.toLocaleString(
                          'en-IN'
                        ) ?? 0}
                      </td>
                    </tr>
                    <tr className="">
                      <td colSpan={4}></td>
                      <td colSpan={4}>
                        <div className="d-flex w-auto gap-3 sm-table-cell-h align-items-center">
                          <FormInputLabel
                            inputName="paymentMethodId"
                            label="Payment Method"
                            required={true}
                          />
                          <select
                            {...register('paymentMethodId')}
                            className="form-select sm-table-cell-h">
                            <option selected value="">
                              --- Select Payment Method ---
                            </option>
                            <option value={0}>Bank - 5%</option>
                            <option value={1}>Bkash - 15%</option>
                            <option value={2}>Card - 11%</option>
                          </select>
                          <p className="text-danger m-0">
                            {errors && errors?.['paymentMethodId']?.message}
                          </p>
                        </div>
                      </td>
                      <td></td>
                      <td>Convenience Fees</td>
                      <td className="text-end">
                        {ticket?.totalPlatformFeesAmount?.toLocaleString(
                          'en-IN'
                        ) ?? 0}
                      </td>
                    </tr>
                    <tr className="">
                      <td colSpan={9}></td>
                      <td className="title my-0 py-0">Grand Total</td>
                      <td className="title text-end">
                        {ticket?.totalCustomerReceivable?.toLocaleString(
                          'en-IN'
                        ) ?? 0}
                      </td>
                    </tr>

                    {totalAdjustmentAmountsLength > 0 &&
                      totalAdjustmentAmounts?.map((totalAdjustment, index) => (
                        <tr key={index}>
                          <td colSpan={9}></td>
                          <td>
                            <button
                              className="bg-transparent py-1"
                              onClick={() => {
                                setSelectedInvoiceId(totalAdjustment?.id);
                                setSelectedInvoiceTypeId(
                                  totalAdjustment?.invoiceTypeId
                                );
                                setIsOpen(true);
                              }}>
                              {totalAdjustment?.invoiceType}{' '}
                              <span className="" style={linkStyle}>
                                {' '}
                                ({totalAdjustment?.invoiceNumber})dd
                              </span>
                            </button>
                          </td>
                          <td className="text-end">
                            {totalAdjustment?.totalAmount?.toLocaleString(
                              'en-IN'
                            ) ?? 0}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                <div className="d-flex gap-2 text-end w-100 justify-content-end mb-2">
                  {/* <div className="d-flex gap-3 align-items-center justify-content-start">
                    <h5>
                      Payment Method:{' '}
                      {isUpdating && <span className="text-danger">*</span>}
                    </h5>
                    <ReactSelectInputController
                      control={control}
                      options={[]}
                      name="paymentMethodId"
                    />
                  </div> */}

                  <div className="d-flex gap-2">
                    {isUpdating && (
                      <button
                        type="reset"
                        className="btn btn-info btn-sm"
                        onClick={() => reset()}>
                        Reset
                      </button>
                    )}
                    <button
                      disabled={!isUpdating}
                      type="button"
                      onClick={() => setIsUpdating(false)}
                      className="btn btn-danger btn-sm">
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm">
                      {!isUpdating ? 'Save' : 'Update Calculated Price'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default BusinessETicketModal;



