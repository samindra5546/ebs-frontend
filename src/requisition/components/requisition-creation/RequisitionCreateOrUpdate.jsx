import { useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import { Fragment, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import CurrencyList from "../../../accounting/utils/CurrencyList.json"

export default function RequisitionCreateOrUpdate({ formFields }) {
  const [showModal, setShowModal] = useState(false);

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
        currency: "BDT"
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

  const currencyData = Object.entries(CurrencyList).map(([code, name]) => ({
    name: name,
    code: code
  }));

  console.log('currencyData: ', currencyData);

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row p-0 m-0">
            {
              formFields?.map((field) => (
                <div
                  key={field?.name}
                  className='col-xs-12 col-lg-6'>
                  <div className="position-relative">
                    <CommonInputFields
                      control={control}
                      type={field?.type}
                      name={field?.name}
                      label={field?.label}
                      placeholder={field?.placeholder}
                      options={field?.options}
                      disabled={field?.disabled}
                      errors={errors}
                      {...field}
                    />
                    {(field?.name === 'notifyTo' ||
                      field?.name === 'approvedBy') &&
                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-primary"
                        style={{ right: 0 }}>
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    }
                    { }
                  </div>
                </div>
              ))
            }
          </div>
          <div className="row">
            <Table
              className='table m-0 table-borderless table-responsive'
            >
              <thead className='thead-primary'>
                <tr className='bg-primary'>
                  <th>SL</th>
                  <th>Item Description</th>
                  <th>Amount</th>
                  <th style={{width: '200px'}}>Currency</th>
                  <th className='text-center' style={{width: '100px'}}>Action</th>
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
                        />
                      </td>

                      {/* currency */}
                      <td style={{width: '200px'}}>
                        <CommonInputFields
                          control={control}
                          type={'dropdown'}
                          name={`requisitionDetails.${index}.currency`}
                          placeholder={'Select Currency'}
                          options={currencyData}
                          disabled={true}
                          dataLabel={'code'}
                          dataValue='code'
                          getSelectedValue={'BDT'}
                          errors={errors}
                        />
                      </td>

                      <td
                        style={{width: '100px'}}
                      >
                         <div 
                        className={"d-flex justify-content-center align-items-center gap-2"} style={{marginTop: -10}}>
                          <button 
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
                         className='bg-white'
                         onClick={() => {
                          append({
                            itemDescription: "",
                            amount: 0,
                            currency: "BDT"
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
              </tbody>
            </Table>
          </div>
        </form>
      </div>
    </div>
  )
}