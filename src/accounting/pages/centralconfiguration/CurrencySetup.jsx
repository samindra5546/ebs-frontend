import React, { Fragment, useState } from 'react'
import 'react-datepicker/dist/react-datepicker.css'
import { MdDelete, MdModeEditOutline } from 'react-icons/md'

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle'
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster'

import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations'
import { API } from '../../api/endpoints'
import { CreateorUpdateCurrency } from '../../components/centralconfiguration'
import CommonCardHeader from '../../components/common/CommonCardHeader'
import CommonFilterFields from '../../components/common/CommonFilterFields'
import CommonTable from '../../components/common/CommonTable'
import useDelete from '../../hooks/use-delete'
import useGET from '../../hooks/use-get.hook'

const CurrencySetup = () => {
  const [searchlayout, setSearchLayout] = useState(false)
  const [addbtn, setAddBtn] = useState()
  const [searchValues, setSearchValues] = useState({})

  const [page, setPage] = useState(1)
  const [size, setSize] = useState(20)
  const [edititem, setEdititem] = useState()
  const [title, setTitle] = useState()

  //heding table
  const headings = [
    { label: 'Currency Code', className: 'w-25', key: 'currencyCode' },
    { label: '  Symbol', className: 'w-25', key: 'currencySymbol' },
    { label: ' Currency Name', className: 'w-25', key: 'currencyName' },
    {
      label: 'Base CUR',
      className: ' ',
      key: 'baseCurrYn',
      render: (value) => {
        if (value === false) {
          return (
            <span
              className="text-white p-2 rounded"
              style={{
                backgroundColor: 'red',
                display: 'inline-block',
                textAlign: 'center',
                paddingLeft: '5px',
                paddingRight: '5px',
                width: '80px',
              }}
            >
              No
            </span>
          )
        } else {
          return (
            <span
              className="text-white p-2 rounded"
              style={{
                backgroundColor: 'green',
                display: 'inline-block',
                textAlign: 'center',
                paddingLeft: '5px',
                paddingRight: '5px',
                width: '80px',
              }}
            >
              Yes
            </span>
          )
        }
      },
    },
    {
      label: 'Status',
      className: ' ',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <span
              className="text-white p-2 rounded"
              style={{
                backgroundColor: 'red',
                display: 'inline-block',
                textAlign: 'center',
                paddingLeft: '5px',
                paddingRight: '5px',
                width: '80px',
              }}
            >
              InActive
            </span>
          )
        } else {
          return (
            <span
              className="text-white p-2 rounded"
              style={{
                backgroundColor: 'green',
                display: 'inline-block',
                textAlign: 'center',
                paddingLeft: '5px',
                paddingRight: '5px',
                width: '80px',
              }}
            >
              Active
            </span>
          )
        }
      },
    },
  ]

  // All Functionality
  const handleAddBtn = () => {
    setAddBtn(true)
  }
  const handleCloseBtn = () => {
    setAddBtn(false)
    setTitle('')
    setEdititem('')
  }

  const handleCloseForm = () => {
    setAddBtn(false)
  }
  // Get fetch all weekend
  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallCurrency + `PageNumber=${page}&PageSize=${size}`,
    searchValues
  )
  const onSuccess = (message) => {
    notifySuccess(message)
    // reset();
    refetch()
    // closebtn()
  }

  // edit currency
  const handleEdit = (item) => {
    setAddBtn(true)
    setEdititem(item)
    setTitle('Edit')
  }

  //delete api call
  const CurrencydeleteapiEndpoint = API.getDeleteCurrency
  const { mutate, isLoading: Loading } = useDelete(
    CurrencydeleteapiEndpoint,
    onSuccess
  )
  // delete currency
  const handleDelete = (item) => {
    let id = item?.id
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id)
        }
      })
    }
  }
  
  // For Excel Download  
  
  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
    },
  ]

  const searchFields = [
    {
      label: 'Currency code',
      name: 'CurrencyCode',
      type: 'text',
      placeholder: 'Enter Currency code',
    },
    {
      label: 'Currency name',
      name: 'CurrencyName',
      type: 'text',
      placeholder: 'Enter Currency name',
    },
    {
      label: 'Base CUR',
      name: 'BaseCUR',
      type: 'status',
    },
    {
      label: 'Status',
      name: 'Status',
      type: 'status',
    },
  ]

  return (
    <Fragment>
      <PageTitle
        activeMenu="Currency Setup "
        motherMenu="Central Configuration"
        pageContent="Currency List"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Currency List'}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              addbtn={addbtn}
            />
            {addbtn && (
              <CreateorUpdateCurrency
                closebtn={handleCloseForm}
                edititem={edititem}
                title={title}
                refetch={refetch}
              />
            )}

            {/* Searching Component  ......................*/}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={data?.data}
                isLoading={isLoading}
                actionIcons={actionIcons}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  )
}

export default CurrencySetup
