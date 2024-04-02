import React, { Fragment, useState } from 'react'
import TableNoDataFound from '../../common/TableNoDataFound'
import CommonInputFields from '../../common/CommonInputFields';
import { Controller } from 'react-hook-form';
import Select from 'react-select';

const isDefaultOptions = [
  { name: 'Yes', value: true },
  { name: 'No', value: false }
];

const MockSupplier = [
  { name: 'Samindra', id: 1 },
  { name: 'Nabil', id: 2 }
];


function ParticularFormTable({
  data,
  register,
  errors,
  control,
  isParticularLoading
}) {

  if (!data || (data?.length === 0) || !Array.isArray(data))
    return isParticularLoading
      ? <TableNoDataFound colSpan={6} title='Loading....' messageType='primary' />
      : <TableNoDataFound colSpan={6} />


  const supplierRow = <tr>
    <td
      className="px-3 text-xl"
      colSpan={5}
    >
      <div className="d-flex gap-3 align-items-center">
        <h5>Supplier:</h5>

        <div className="mb-2 col-xs-12 col-sm-8 col-md-6 col-lg-4 col-xl-3">
          <Controller
            control={control}
            name="supplierID"
            defaultValue={null}
            render={({ field: { onChange, value, ref } }) => {
              const selectedOpn = MockSupplier?.find(
                (e) => value === e?.id
              );

              return (
                <Select
                  required
                  inputRef={ref}
                  inputId="val-supplierID"
                  options={MockSupplier}
                  getOptionLabel={(option) => option?.name}
                  getOptionValue={(option) => option?.id}
                  onChange={(e) => {
                    onChange(e.id);
                  }}
                  value={selectedOpn ?? null}
                  classNamePrefix="select"
                  placeholder="Select Supplier"
                  style={{
                    lineHeight: '35px',
                    color: '#7e7e7e',
                    paddingLeft: ' 15px'
                  }}
                />
              );
            }}
          />
        </div>
      </div>
    </td>
  </tr>

  const dataRow = data?.map((particular, index) => (
    <tr key={particular?.id} className='border-0'>
      <td className='border-0'>
        <input
          type="hidden"
          {...register(`${index}.voucherParticularId`)}
          value={particular?.voucherParticularId || ''}
        />
        <input
          type='hidden'
          {...register(`${index}.chartOfParentAccountId`)}
          value={particular?.chartOfParentAccountId || ''}
        />
        <input
          type='hidden'
          {...register(`${index}.chartOfAccountId`)}
          value={particular?.chartOfAccountId || ''}
        />
        <div className="d-flex align-item-center gap-2">
          <CommonInputFields
            errors={errors}
            type={'checkbox'}
            name={`${index}.isSending`}
            control={control}
            id={`${index}.isSending`}
          />
          <label htmlFor={`${index}.isSending`} className='fw-semibold mt-1'>{particular?.particularName}</label>
        </div>
      </td>

      <td className="px-3">
        <CommonInputFields
          errors={errors}
          type={'text'}
          name={`${index}.parentAccName`}
          value={particular?.parentAccName}
          control={control}
          disabled
        />
      </td>

      <td className="px-3">
        <CommonInputFields
          errors={errors}
          type={'text'}
          name={`${index}.parentAccountNo`}
          value={particular?.parentAccountNo}
          control={control}
          disabled
        />
      </td>

      <td className="px-3">
        <CommonInputFields
          errors={errors}
          type={'text'}
          name={`${index}.parentAccType`}
          value={particular?.parentAccType}
          control={control}
          disabled
        />
      </td>

      <td className="px-3">
        <CommonInputFields
          errors={errors}
          type={'text'}
          name={`${index}.AccName`}
          control={control}
        />
      </td>

      <td className="px-3 d-flex justify-content-center">
        <CommonInputFields
          errors={errors}
          type={'checkbox'}
          name={`${index}.isDefault`}
          control={control}
        />
      </td>
    </tr>
  ));

  return <Fragment>
    {supplierRow}
    {dataRow}
  </Fragment>
}

export default ParticularFormTable