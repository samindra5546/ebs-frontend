import { Fragment, useState } from 'react'
import Tab from 'react-bootstrap/Tab'
import Tabs from 'react-bootstrap/Tabs'
import { MdModeEditOutline } from 'react-icons/md'
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle'
import { API } from '../../api/endpoints'
import CommonCardHeader from '../../components/common/CommonCardHeader'
import CommonFilterFields from '../../components/common/CommonFilterFields'
import CommonTable from '../../components/common/CommonTable'
import CreateVoucherEntry from '../../components/voucher/voucherEntry/CreateVoucherEntry'
import useExcelDownload from '../../hooks/use-download-excel'
import useGET from '../../hooks/use-get.hook'
import accountingAxiosInstance from '../../utils/accountingAxiosInstance'
import formatDate from '../../utils/formatDate'

const searchFields = [
  {
    label: 'Transaction Number',
    name: 'TransNo',
    type: 'text',
    placeholder: 'Enter Transaction Number',
  },
  {
    label: 'Transaction Date',
    name: 'TransDate',
    type: 'date',
    placeholder: 'Enter Transaction Date',
  },
  {
    label: 'Clearing  Date',
    name: 'ClearingDate',
    type: 'date',
    placeholder: 'Enter Clearing Date',
  },
  {
    label: 'General Particular',
    name: 'GenParticular',
    type: 'text',
    placeholder: 'Enter GenParticular ',
  },
]

const headings = [
  { label: 'TXN No', className: 'w-25', key: 'transNo' },
  {
    label: 'TXN Date',
    className: 'w-25',
    key: 'transDate',
    render: (value) => formatDate(value),
  },
  {
    label: 'Clearing Date',
    className: 'w-25',
    key: 'clearingDate',
    render: (value) => formatDate(value),
  },
  { label: 'General Particular', className: 'w-25', key: 'genParticular' },
]

const reviewHeadings = [
  { label: 'TXN No', className: 'w-25', key: 'transNo' },
  {
    label: 'TXN Date',
    className: 'w-25',
    key: 'transDate',
    render: (value) => formatDate(value),
  },
  {
    label: 'Clearing Date',
    className: 'w-25',
    key: 'clearingDate',
    render: (value) => formatDate(value),
  },
  { label: 'General Particular', className: 'w-25', key: 'genParticular' },
  { label: 'Review Comment', className: 'w-25', key: 'reviewComment' },
]

function VoucherEntry() {
  const [key, setKey] = useState('alllist')

  const [searchValues, setSearchValues] = useState({})
  const [searchlayout, setSearchLayout] = useState(false)
  const [addbtn, setAddBtn] = useState(false)
  const [editData, setEditData] = useState({})
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(20)

  const handleAddBtn = () => {
    setAddBtn(true)
  }

  const { data, isLoading, isError, error, refetch } = useGET(
    (key === 'alllist' ? API.GetAllTransaction : API.GetAllReviewTransaction) +
      `PageNumber=${page}&PageSize=${size}&IsBranchWise=true&IsUserWise=true`,
    searchValues
  )
 
  const alltransaction = API.AllTransactionExport
  const allreview = API.AllReviewExport

 
  const {downloadExcel, isLoading:excelLoading} = useExcelDownload();

  const handleExport = () => {
    const apiEndpoint = key === 'alllist' ? alltransaction : allreview; 
    const fileName = key === 'alllist' ? "AllListExport" : "ReviewListExport";
    const searchValue = {...searchValues, IsBranchWise:true,IsUserWise:true}
    downloadExcel(apiEndpoint, searchValue, fileName)
  }

  const handleCloseBtn = () => {
    setAddBtn(false)
    setEditData({})
  }

  const handleCloseForm = () => {
    setAddBtn(false)
    setEditData(null)
  }

  const fetchEditData = async (id) => {
    const path = `${API.GetPrePostingTransactionById}/${id}`
    try {
      const response = await accountingAxiosInstance.get(path);
      setEditData(response?.data?.data)
    } catch (error) {
      throw new Error('Error fetching data from API')
    }
  }

  const handleEdit = (item) => {
    setAddBtn(true)
    fetchEditData(item?.id)
  }

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
    },
  ]

  return (
    <Fragment>
      <PageTitle
        activeMenu="Voucher Entry"
        motherMenu="Voucher"
        pageContent="voucherEntry"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher Entry List'}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              addbtn={addbtn}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
            />
            {addbtn === true && (
              <CreateVoucherEntry
                closebtn={handleCloseForm}
                editItem={editData}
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
              <div>
                <Tabs
                  defaultActiveKey="alllist"
                  id="uncontrolled-tab-example"
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                  onSelect={(k) => setKey(k)}
                >
                  <Tab eventKey="alllist" title="All List">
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
                  </Tab>
                  <Tab eventKey="reviewlist" title="Review List">
                    <CommonTable
                      headings={reviewHeadings}
                      data={data?.data}
                      isLoading={isLoading}
                      actionIcons={actionIcons}
                      page={page}
                      setPage={setPage}
                      size={size}
                      setSize={setSize}
                      refetch={refetch}
                    />
                  </Tab>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  )
}

export default VoucherEntry
