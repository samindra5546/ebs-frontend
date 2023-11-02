import React from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import { Fragment } from 'react'
import Select from 'react-select'
import MultiSelectController from '../../../admin/Components/Common/TripDetailsInputs/MultiSelectController'
import { useForm } from 'react-hook-form'


//STYLE
	const customReactSelectStyles = {
		control: (defaultStyles) => ({
			...defaultStyles,
			padding: '0 !important',
			fontSize: '1rem',
			fontWeight: '400',
			lineHeight: '1.5',
			color: '#212529',
			backgroundColor: '#fff',
			border: '1px solid #9568ff !important',
			borderRadius: '0.625rem'
		})
	}


const TourPackageReport = () => {

  const onSubmit =() => {
    console.log("test")
  }

    const { control, handleSubmit, reset, setValue, setFocus } = useForm({
      mode: 'all',
      // resolver: yupResolver(dynamicMarkupSchema)
    })
	
	return (
    <div>
      <PageTitle activeMenu="Tour Package" motherMenu="Reports" />

      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Fragment>
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Package Inquiry Info</h4>
            </div>

            <div
              onChange={() => console.log('first')}
              className="col-lg-12 d-flex justify-content-center align-items-center my-5">
              <p className="d-inline-block mb-0 ">
                <input
                  type="radio"
                  checked
                  value={2}
                  className=" align-middle"
                  // {...register('inquiryStatus', {
                  // 	valueAsNumber: true
                  // })}
                />
                <span className="px-2">Tour Package Details Report</span>
              </p>
              <p className="d-inline-block mb-0 mx-3">
                <input
                  type="radio"
                  value={5}
                  className="align-middle"
                  // {...register('inquiryStatus', {
                  // 	valueAsNumber: true
                  // })}
                />
                <span className="px-2">Tour Package Summary Report</span>
              </p>
            </div>
          </div>
        </Fragment>
        <Fragment>
          <div className="card">
            <div className="card-body">
              <h4>Report Filtering Criteria</h4>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Package Type
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <div className="col-lg-8">
                      <MultiSelectController
                      control={control}
                      listFieldName="suppliers"
                      listOptions={["SDCCD0" , "dCSCDSC"]}
                    />
                    </div>

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Location
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Select
                      placeholder={'Select an Inquiry ID'}
                      // {...register('inquiry_list')}
                      options={[]}
                      onChange={(e) => {
                        // setSelectedInquiryId(e.value)
                        // setValue('tourInquiryId', e.value)
                        // setValue('responseText', '')
                      }}
                      // onInputChange={handleInputChange}
                      styles={customReactSelectStyles}
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Package Name
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Select
                      placeholder={'Select an Inquiry ID'}
                      // {...register('inquiry_list')}
                      options={[]}
                      onChange={(e) => {
                        // setSelectedInquiryId(e.value)
                        // setValue('tourInquiryId', e.value)
                        // setValue('responseText', '')
                      }}
                      // onInputChange={handleInputChange}
                      styles={customReactSelectStyles}
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Package Category
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Select
                      placeholder={'Select an Inquiry ID'}
                      // {...register('inquiry_list')}
                      options={[]}
                      onChange={(e) => {
                        // setSelectedInquiryId(e.value)
                        // setValue('tourInquiryId', e.value)
                        // setValue('responseText', '')
                      }}
                      // onInputChange={handleInputChange}
                      styles={customReactSelectStyles}
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-xl-12">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-2 col-sm-6 col-form-label">
                    Date Range
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div
                    onChange={() => console.log('first')}
                    className="col-lg-6 d-flex align-items-center p-0">
                    <p className="d-inline-block mb-0 ">
                      <input
                        type="radio"
                        checked
                        value={2}
                        className=" align-middle"
                        // {...register('inquiryStatus', {
                        // 	valueAsNumber: true
                        // })}
                      />
                      <span className="px-2">Booking Date</span>
                    </p>
                    <p className="d-inline-block mb-0 mx-3">
                      <input
                        type="radio"
                        value={5}
                        className="align-middle"
                        // {...register('inquiryStatus', {
                        // 	valueAsNumber: true
                        // })}
                      />
                      <span className="px-2">Journey Date</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    From
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Select
                      placeholder={'Select an Inquiry ID'}
                      // {...register('inquiry_list')}
                      options={[]}
                      onChange={(e) => {
                        // setSelectedInquiryId(e.value)
                        // setValue('tourInquiryId', e.value)
                        // setValue('responseText', '')
                      }}
                      // onInputChange={handleInputChange}
                      styles={customReactSelectStyles}
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    To
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Select
                      placeholder={'Select an Inquiry ID'}
                      // {...register('inquiry_list')}
                      options={[]}
                      onChange={(e) => {
                        // setSelectedInquiryId(e.value)
                        // setValue('tourInquiryId', e.value)
                        // setValue('responseText', '')
                      }}
                      // onInputChange={handleInputChange}
                      styles={customReactSelectStyles}
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Fragment>
      </form>
    </div>
  )
}

export default TourPackageReport
