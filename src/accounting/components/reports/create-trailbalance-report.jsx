import React from 'react'
import { Button, Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import CommonInputFields from '../common/CommonInputFields'

const CreateTrailbalanceReport = ({ fields }) => {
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
    // resolver: yupResolver(),
  })
  const _handleSubmit = (data) => {
    console.log(data, 'datas')
  }

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields.map((item, index) => (
              <Col
                sm={
                  item?.name === 'BranchSelection' || item?.name === 'DateRange'
                    ? 12
                    : 6
                }
              >
                <fieldset
                  key={item?.index}
                  className="border border-2  rounded"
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

                  {item?.name === 'BranchSelection' ? (
                    // Render content for 'BranchSelection'
                    <div className="row">
                      {item?.options?.map((field, index) => (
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
                  ) : item?.name === 'DateRange' ? (
                    // Render content for 'DateRange'
                    <div className="row">
                      {item?.options?.map((field, index) => (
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
                  ) : item?.name === 'Others' ?(
                    // Render a default or fallback content here if neither condition is met
                    <div className="row">
                    {item?.options?.map((field, index) => (
                      <div key={index} className="col-md-6">
                        <CommonInputFields
                          // label={field?.label}
                          errors={errors}
                          type={field?.type}
                          name={field?.name}
                          control={control}
                          {...field}
                        />
                      </div>
                    ))}
                  </div>
                  ) :''}
                  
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
  )
}

export default CreateTrailbalanceReport
