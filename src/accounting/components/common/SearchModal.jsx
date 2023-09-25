import React, { useEffect, useMemo, useState } from 'react'
import { Form } from 'react-bootstrap'
import { Controller, useForm } from 'react-hook-form'
import { API } from '../../api/endpoints'
import CommonFormLayout from './CommonFormLayout'
import { CustomDropdown } from './CommonInputFields'
import CommonModal from './CommonModal'

import { AiOutlineSelect } from 'react-icons/ai'
import { SearchLoader } from '../../assets'
import useGET from '../../hooks/use-get.hook'
import CommonTable from './CommonTable'

const ShowSearchList = ({
  isLoading,
  tableData,
  getItemFromParentGlTable,
  onClose,
  reset,
  refetch,
  size,
  setSize,
  page,
  setPage,
}) => {
  const handleEdit = (item) => {
    getItemFromParentGlTable(item)
    // setGlCode({ glCode: item?.accountNo, glname: item?.accName })
    onClose()
    reset()
  }

  const headings = [
    { label: 'Account Name', className: 'w-25', key: 'accName' },
    { label: 'GL Code', className: 'w-25', key: 'accountNo' },
    { label: 'GL Type', className: 'w-25', key: 'accTypeName' },
  ]

  const actionIcons = [
    {
      icon: <AiOutlineSelect color="#610EC8" fontWeight={'800'} size={16} />,
      handler: handleEdit,
      bgColor: '#EDE1FC',
    },
  ]

  return (
    <div className="card-body">
      {tableData?.data?.length > 1 ? (
        <CommonTable
          headings={headings}
          data={tableData}
          isLoading={isLoading}
          actionIcons={actionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
          refetch={refetch}
          action
        />
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <img
            src={SearchLoader}
            alt="SearchLoader"
            style={{ width: '400px', height: '200px' }}
          />
        </div>
      )}
    </div>
  )
}

// serarch Modal Component .......................
const SearchModal = ({
  show,
  onClose,
  size,
  getItemFromParentGlTable,
  criteria,
  category,
}) => {
  const [page, setPage] = useState(1)
  const [pagesize, setSize] = useState(10)
  const [params, setParams] = useState('')

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue,
  } = useForm({})

  useEffect(() => {
    if (category) {
      setValue('categoryId', category ? category : null)
    }
  }, [category])

  const { data, isLoading, isError, error } = useGET(
    API.GetChartOfAccountForSearching +
      `?accountType=${criteria}&PageNumber=${page}&PageSize=${pagesize} + ${params}`
  )

  const _handleSubmit = (formData) => {
    const queryParams = `&categoryId=${formData.categoryId || ''}&accountNo=${
      formData.accountNo || ''
    }&accountName=${formData.accountName || ''}&status=${
      formData.status || ''
    }&PageNumber=${page}&PageSize=${pagesize}`
    setParams(queryParams)
  }

  const tableData = useMemo(() => data?.data, [data?.data])

  return (
    <CommonModal show={show} size={size}>
      <CommonFormLayout
        closebtn={onClose}
        title={'Search Account'}
        reset={reset}
      >
        <div className="card-body">
          <div className="form-validation">
            <Form onSubmit={handleSubmit(_handleSubmit)}>
              <div className="row mx-auto ">
                <div className="col-xl-12">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear"
                    >
                      Searching Criteria
                    </label>
                    <div className="col-lg-8">
                      <Controller
                        name="accountType"
                        control={control}
                        defaultValue={criteria ? criteria : null} // Set the default value to
                        render={({ field }) => (
                          <div className="d-flex gap-3">
                            <Form.Check
                              id="p"
                              label="Parent Account"
                              type="radio"
                              value="p"
                              checked={field.value === 'p'}
                              onChange={() => field.onChange('p')}
                              disabled={criteria === 'c' ? true : false}
                            />
                            <Form.Check
                              id="c"
                              label="Subsidiary Account"
                              type="radio"
                              value="c"
                              checked={field.value === 'c'}
                              onChange={() => field.onChange('c')}
                              disabled={criteria === 'p' ? true : false}
                            />
                          </div>
                        )}
                      />
                    </div>
                  </div>

                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear"
                    >
                      Account No.
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        name="accountNo"
                        control={control}
                        render={({ field }) => (
                          <input
                            type="text"
                            className="form-control"
                            {...field}
                            placeholder="Account No."
                          />
                        )}
                      />
                    </div>
                  </div>
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear"
                    >
                      Account Name
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        name="accountName"
                        control={control}
                        render={({ field }) => (
                          <input
                            type="text"
                            className="form-control"
                            {...field}
                            placeholder="Account Name"
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear"
                    >
                      Account Category
                    </label>
                    <div className="col-lg-6">
                      <CustomDropdown
                        name="categoryId"
                        control={control}
                        placeholder="Select Account Category"
                        asyncOptionsUrl={API.GetDropdownForAccTypes}
                        dataLabel={'name'}
                        dataValue={'id'}
                        disabled={category ? true : false}
                      />
                    </div>
                  </div>
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="fiscalyear"
                    >
                      Account Status
                    </label>
                    <div className="col-lg-8">
                      <Controller
                        name="status"
                        control={control}
                        defaultValue={true} // Set the default value to true
                        render={({ field }) => (
                          <div className="d-flex gap-3">
                            <Form.Check
                              id="yes"
                              label="Yes"
                              type="radio"
                              value={true}
                              checked={field.value === true}
                              onChange={() => field.onChange(true)}
                            />
                            <Form.Check
                              id="no"
                              label="No"
                              type="radio"
                              value={false}
                              checked={field.value === false}
                              onChange={() => field.onChange(false)}
                            />
                          </div>
                        )}
                      />
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                    <button type="submit" className="btn btn-primary mt-2">
                      Search
                      {/* {isLoading
                                                ? 'Loading...'
                                                : ' Search'} */}
                    </button>
                    {/* <button
                                            className="btn btn-danger mt-2"
                                            onClick={() => reset()}
                                        >
                                            Clear
                                        </button> */}
                  </div>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </CommonFormLayout>

      <ShowSearchList
        getItemFromParentGlTable={getItemFromParentGlTable}
        tableData={tableData}
        onClose={onClose}
        reset={reset}
        page={page}
        setPage={setPage}
        size={pagesize}
        setSize={setSize}
        isLoading={isLoading}
      />
    </CommonModal>
  )
}

export default SearchModal
