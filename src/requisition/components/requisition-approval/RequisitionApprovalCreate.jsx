import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields, { Label } from '../../../accounting/components/common/CommonInputFields';
import { useState } from 'react';
import { Table, Button } from 'react-bootstrap';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import useGET from '../../hooks/useGet';
import { API } from '../../api/endpoints';
import Select from 'react-select';
import CustomAttachment from '../custom/CustomAttachment';
import CommonTable from '../../../accounting/components/common/CommonTable';
import { allowOnlyIntegerNumber } from './../../../accounting/utils/commonFunc';
import { BiSearch } from 'react-icons/bi';

const headings = [
  { label: "Review Date", className: "w-33", key: 'reviewDate' },
  { label: "Remarks", className: "w-33", key: 'remarks' },
  { label: "Review Given By", className: "w-33", key: 'reviewGivenBy' },
];

const data = [
  {
    id: 1,
    reviewDate: '20-Jan-2024',
    remarks: 'Lorem ipsum dolor sit amet, ',
    reviewGivenBy: "Abdhullah khan"
  }, {
    id: 2,
    reviewDate: '20-Jan-2024',
    remarks: 'Lorem ipsum dolor sit amet, ',
    reviewGivenBy: "Md. Kauser"
  }, {
    id: 3,
    reviewDate: '20-Jan-2024',
    remarks: 'Lorem ipsum dolor sit amet, ',
    reviewGivenBy: "Sukanto BB"
  }, {
    id: 4,
    reviewDate: '20-Jan-2024',
    remarks: 'Lorem ipsum dolor sit amet, ',
    reviewGivenBy: "Yasin Mia"
  },
];

function RequisitionApprovalCreate({ formFields }) {
  const [showModal, setShowModal] = useState(false);

  // data fetching
  const {
    data: currencyDropdownData,
    isLoading: currencyDropdownLoading
  } = useGET({
    apiEndpoint: API.GET_CURRENCY_INFORMATION_DROPDOWN__URL
  })

  const _options = [
    { id: 1, name: 'mehedi.nabil@gmail.com', code: 'mng' },
    { id: 2, name: 'mehedi.nabil@technonext.com', code: 'mnt' },
  ].map((option) => {
    return {
      label: option?.name,
      value: option?.id,
    }
  });

  // form hook
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: {
      requisitionDate: new Date(),
      requisitionDetails: [{
        itemDescription: '',
        amount: 0,
        currencyId: currencyDropdownData?.data?.[0]?.id,
        currency: currencyDropdownData?.data?.[0]?.code,
        currencyName: currencyDropdownData?.data?.[0]?.name,
      }]
    },
    values: {
      totalAmountCurrency: currencyDropdownData?.data?.[0]?.code,
      requisitionDetails: [{
        currencyId: currencyDropdownData?.data?.[0]?.id,
        currency: currencyDropdownData?.data?.[0]?.code,
        currencyName: currencyDropdownData?.data?.[0]?.name,
      }]
    }
  });

  // submit form
  function onSubmit(data) {
    console.log('data: ', data);
  }

  // reset form
  function handleReset() {
    reset();
  }

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'requisitionDetails'
  });

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row p-0 m-0">
            {
              formFields?.map((formField) => (
                <div
                  key={formField?.name}
                  className={formField?.name === 'attachment' ? 'col-xs-12' : 'col-xs-12 col-lg-6'}>
                  <div className="position-relative">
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
                                isDisabled={true}
                                closeMenuOnSelect={false}
                                isMulti
                                options={_options}
                                {...field}
                              />
                            )}
                          />
                          {errors?.[formField?.name] && (
                            <p className="text-danger m-0">Please Select Notify user email</p>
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
                              registerName={'image'}
                              registerpath={(v) =>
                                setValue(`image.path`, v?.path)
                              }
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
                        />
                    }
                    {
                      formField?.name === 'requisitionId' && (
                        <Button
                          className="position-absolute top-0 p-2"
                          variant="outline-primary"
                          disabled={true}
                          style={{ right: 0 }}>
                          <BiSearch
                            size={25}
                          />
                        </Button>
                      )}
                  </div>
                </div>
              ))
            }
          </div>

          <div className="row mx-0 ">
            {/* ----- start approver component ----- */}
            {/* approval list table */}
            <h5 className='mt-5'># Remarks List</h5>
            <CommonTable
              headings={headings}
              data={data}
              page={0}
              size={0}
            />

            <div className="col-12 mb-5">
              <Label
                label={'📄 Approver Remarks'}
              />
              <textarea
                className='form-control'
                placeholder='Write Approver Remarks Here...'
                {...register('approverRemarks')}
              />

              {errors.rateAtBuy && (
                <p className="text-danger m-0">
                  {errors?.approverRemarks?.message}
                </p>
              )}
            </div>
            {/* ----- end approver component ----- */}

            {/* requisition details table */}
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
                        className='fs-5'
                        style={{
                          maxWidth: '3rem',
                          whiteSpace: 'nowrap',
                          marginTop: '-20px',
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
                      </td>

                      {/* currency */}
                      <td style={{ width: '200px' }}>
                        <CommonInputFields
                          control={control}
                          type={'dropdown'}
                          name={`requisitionDetails.${index}.currency`}
                          placeholder={'Select Currency'}
                          options={currencyDropdownData?.data}
                          dataLabel='code'
                          dataValue='code'
                          disabled={true}
                          errors={errors}
                        />
                      </td>

                      <td
                        style={{ width: '100px' }}
                      >
                        <div
                          className={"d-flex justify-content-center align-items-center gap-2"} style={{ marginTop: -10 }}>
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
                                currency: currencyDropdownData?.data?.[0]?.code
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
                      value={"99000323344"}
                    />
                  </td>

                  {/* total amount currency */}
                  <td>
                    <CommonInputFields
                      control={control}
                      type={'dropdown'}
                      name={`totalAmountCurrency`}
                      options={currencyDropdownData?.data}
                      dataLabel='code'
                      dataValue='code'
                      disabled={true}
                      errors={errors}
                    />
                  </td>
                </tr>
              </tbody>
            </Table>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => reset()}>
                {"Reject"}
              </button>

              <button type="submit" className="btn btn-primary mt-2">
                {"Approve"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RequisitionApprovalCreate