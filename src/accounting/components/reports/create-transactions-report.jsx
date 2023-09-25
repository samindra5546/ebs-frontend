import { yupResolver } from '@hookform/resolvers/yup'
import React from 'react'
import { Button, Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import TransactionReportSchema from '../centralconfiguration/validation/transactionreport-validation-schema'
import CommonInputFields from '../common/CommonInputFields'

const CreateTransactionReport = ({ fields }) => {
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(TransactionReportSchema),
  })

  const _handleSubmit = (data) => {
    console.log(data, 'datas')
  }
  return (
    <div>
      <div className="card-body">
        <div className="form-validation ">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((item, index) => (
                <Col
                  key={index}
                  sm={
                    item?.name === 'TXNBase' || item?.name === 'DateFilter'
                      ? 12
                      : 6
                  }
                >
                  <fieldset
                    key={item?.index}
                    className="border rounded"
                    style={{ marginBottom: '2%', paddingLeft: '2%' }}
                  >
                    <legend className="float-none w-auto">{item?.title}</legend>

                    <div key={index}>
                      <CommonInputFields
                        errors={errors}
                        control={control}
                        type={item?.type}
                        name={item.name}
                        {...item}
                      />
                    </div>
                    {item?.name === 'TXNBase' && (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={index} className="col-md-4">
                            <CommonInputFields
                              label={field?.label}
                              errors={errors}
                              type={field?.type}
                              name={field?.name}
                              control={control}
                              {...field}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {item?.name === 'DateFilter' && (
                      <div className="row">
                        <div className="d-flex justify-content-center gap-5 items-center mb-1">
                          {item?.radiogroup && (
                            <>
                              <CommonInputFields
                                errors={errors}
                                type={item?.radiogroup?.type}
                                name={item?.radiogroup?.name}
                                control={control}
                                {...item?.radiogroup}
                              />
                            </>
                          )}
                        </div>

                        {item?.options?.map((field) => (
                          <div key={index} className="col-md-6">
                            <CommonInputFields
                              label={field?.label}
                              errors={errors}
                              type={field?.type}
                              name={field?.name}
                              control={control}
                              {...field}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </fieldset>
                </Col>
              ))}
            </Row>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                submit
              </Button>
              <button type="button" className="btn btn-success mt-2">
                Print
              </button>
              {/* <button type="button" className="btn btn-danger mt-2">
                      preview
                    </button> */}
              <button type="button" className="btn btn-danger mt-2">
                Export
              </button>
              <button type="button" className="btn btn-danger mt-2">
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateTransactionReport
