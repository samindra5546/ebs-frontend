import { Fragment, useState, useTransition } from 'react'
import 'react-datepicker/dist/react-datepicker.css'
import { MdDelete, MdModeEditOutline } from 'react-icons/md'


import PageTitle from '../../../flight/components/SharedLayouts/PageTitle'
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster'

import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations'
import { API } from '../../api/endpoints'
import { CreateorUpdateCashFlow } from '../../components/centralconfiguration/cashFlowStatement/create-or-update-cashFlow.component'
import CommonCardHeader from '../../components/common/CommonCardHeader'
import CommonFilterFields from '../../components/common/CommonFilterFields'
import CommonTable from '../../components/common/CommonTable'
import useDelete from '../../hooks/use-delete'
import useGET from '../../hooks/use-get.hook'
import accountingAxiosInstance from '../../utils/accountingAxiosInstance'
import formatDate from '../../utils/formatDate'

const searchFields = [
  {
    label: 'Description',
    name: 'Description',
    type: 'text',
    placeholder: 'Enter Description',
  },
  {
    label: 'SetupDate',
    name: 'SetupDate',
    type: 'date',
    placeholder: 'Enter Setup Date',
  },
  {
    label: 'Status',
    name: 'Status',
    type: 'status',
  },
]
function CashFlowStatement() {
  const [editData, setEditData] = useState(null)
  const [searchlayout, setSearchLayout] = useState(false)
  const [addbtn, setAddBtn] = useState(false)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(20)
  // const [edititem, setEditItem] = useState(null)
  const [isPending, startTransition] = useTransition()
  const [title, setTitle] = useState('')
  const [searchValues, setSearchValues] = useState({})

  //heding table
  const headings = [
    { label: 'Description', className: 'w-25', key: 'description' },

    {
      label: 'Setup Date',
      className: 'w-25',
      key: 'setupDate',
      render: (value) => {
        if (value) {
          return formatDate(value)
        }
      },
    },
    {
      label: 'Status',
      className: '',
      key: 'dataStatusFlag',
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
              Inactive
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
  const handleCloseForm = () => {
    setAddBtn(false)
    setEditData(null)
    setTitle('')
  }

  // All Functionality
  const handleAddBtn = () => {
    startTransition(() => {
      setAddBtn(true)
    })
  }

  const handleCloseBtn = () => {
    setAddBtn(false)
  }

  // Get fetch all CSF Parent Details
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllCSFParentDetails + `PageNumber=${page}&PageSize=${size}`,
    { ...searchValues, SetupDate: formatDate(searchValues?.SetupDate) }
  )

  // Edit Parent Details
  const fetchEditData = async (id) => {
    const cfsParentDetailEndpoint = `${API.GetOneCFSParentDetail}/${id}`
    try {
      const response = await accountingAxiosInstance.get(
        cfsParentDetailEndpoint,
      );
      setEditData(response?.data?.data)
    } catch (error) {
      throw new Error('Error fetching data from API')
    }
  }

  const handleEdit = (item) => {
    fetchEditData(item?.id)
    setAddBtn(true)
    setTitle('Edit')
    // let id = item?.id
    // mutate(id)
  }

  const onSuccess = (message) => {
    notifySuccess(message)
    refetch()
    // closebtn()
  }

  // delete Parent Details
  const DeleteCFSParentDetail = API.DeleteOneCFSParentDetail
  const { mutate: DeleteDetail, isLoading: Loading } = useDelete(
    DeleteCFSParentDetail,
    onSuccess
  )
  // delete Parent Detail
  const handleDelete = (item) => {
    let id = item?.id
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteDetail(id)
        }
      })
    }
  }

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

  return (
    <Fragment>
      <PageTitle
        activeMenu="Statement"
        motherMenu="Cash Flow"
        pageContent="Cash Flow"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Cash Flow'}
              handleAdd={handleAddBtn}
              handleClose={handleCloseForm}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              // setEdititem={setEditData}
              showfilter
              addbtn={addbtn}
            />

            {addbtn && (
              <CreateorUpdateCashFlow
                closebtn={handleCloseForm}
                editItem={editData}
                title={title}
                refetch={refetch}
              />
            )}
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

export default CashFlowStatement
