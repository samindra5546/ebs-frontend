import React, { Fragment, useState } from 'react'
import 'react-datepicker/dist/react-datepicker.css'

// Inner Import


import { API } from '../../api/endpoints'
import { CreateorUpdateFiscal } from '../../components/centralconfiguration/fiscal/create-or-update-fiscal.component'
import CommonCardHeader from '../../components/common/CommonCardHeader'
import CommonTable from '../../components/common/CommonTable'
import useDelete from '../../hooks/use-delete'
import useGET from '../../hooks/use-get.hook'

// Icons Import
import { MdDelete, MdModeEditOutline } from 'react-icons/md'

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle'
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster'
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations'
import CommonFilterFields from '../../components/common/CommonFilterFields'
import useExcelDownload from '../../hooks/use-download-excel'
import formatDate from '../../utils/formatDate'

const FiscalYearSetup = () => {
  // All Use State .......
  const [searchValues, setSearchValues] = useState({})
  const [searchlayout, setSearchLayout] = useState(false)
  const [addbtn, setAddBtn] = useState(false)

  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)

  const fiscalExport = API.FinancialExport;
  const [fiscalData, setFiscalData] = useState(null)
  const [isUpdateMode, setIsUpdateMode] = useState(false)

  const headings = [
    { label: 'Financial Year Name', className: 'w-25 ', key: 'name' },
    {
      label: 'StartDate',
      className: 'w-25',
      key: 'fromDate',
      render: (value) => {
        if (value) {
          return formatDate(value)
        }
      },
    },
    {
      label: 'EndDate',
      className: 'w-25',
      key: 'toDate',
      render: (value) => {
        if (value) {
          return formatDate(value)
        }
      },
    },
    {
      label: 'Status',
      className: 'w-20 ',
      key: 'isEffective',
      render: (value) => {
        if (value === true) {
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
        } else {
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
              Inactive
            </span>
          )
        }
      },
    },
  ]

  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllFiscalYear + `PageNumber=${page}&PageSize=${size}`,
    {
      ...searchValues,
      FromDate: formatDate(searchValues?.FromDate),
      ToDate: formatDate(searchValues?.ToDate),
    }
  )
  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload()

  const handleExport = () =>{
    const fileName = "FinancialData"; 
    downloadExcel(fiscalExport, searchValues, fileName)


  }
  const handleAddBtn = () => {
    setAddBtn(true)
    setIsUpdateMode(false)
    setFiscalData(null)
  }
  const handleCloseBtn = () => {
    setAddBtn(false)
    setFiscalData(null)
    setIsUpdateMode(false)
  }

  const handleCloseForm = () => {
    setAddBtn(false)
    setFiscalData(null)
  }

  const handleEdit = (item) => {
    setAddBtn(true)
    setIsUpdateMode(true)
    setFiscalData(item)
  }

  //delete api call
  const onSuccess = (message) => {
    notifySuccess(message)
    refetch()
  }

  const fiscalDeleteEndpoint = API.DeleteFiscalYear
  const { mutate: fiscalYearDelete, isLoading: Loading } = useDelete(
    fiscalDeleteEndpoint,
    onSuccess
  )

  const handleDelete = (item) => {
    if (item?.id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          fiscalYearDelete(item?.id)
        }
      })
    }
  }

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
      label: 'Fiscal Year Name',
      name: 'Name',
      type: 'dropdown',
      asyncOptionsUrl: API.fiscaldropdownyear,
      dataLabel: 'name',
      dataValue: 'name',
      placeholder: 'Enter Financial Year Name',
    },
    {
      label: 'Start Date',
      name: 'FromDate',
      type: 'date',
      placeholder: 'Enter Start Date',
    },
    {
      label: 'End Date',
      name: 'ToDate',
      type: 'date',
      placeholder: 'Enter End Date',
    },

    {
      label: 'Status',
      name: 'IsEffective',
      type: 'status',
    },
  ]

  return (
    <Fragment>
      <PageTitle
        activeMenu="financial-year-setup"
        motherMenu="Central Configuration"
        pageContent="financial-year-setup"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Financial Year Setup'}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              addbtn={addbtn}
              setEdititem={setFiscalData}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
            />
            {addbtn && (
              <CreateorUpdateFiscal
                id={isUpdateMode}
                data={fiscalData}
                closebtn={handleCloseForm}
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
                action
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  )
}

export default FiscalYearSetup
