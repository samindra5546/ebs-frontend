// import { yupResolver } from '@hookform/resolvers/yup'
// import { useCallback, useState } from 'react'
// import { Badge, Button, Form } from 'react-bootstrap'
// import { useFieldArray, useForm } from 'react-hook-form'
// import { BsEye } from 'react-icons/bs'
// import { toast } from 'react-toastify'
// import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
// import { notifySuccess } from '../../../admin/Components/SharedLayouts/Toaster'
// import globalAxiosInstance from '../../../helper/axiosInterceptor'
// import { API } from '../../api/endpoints'
// import CommonTable from '../../components/common/CommonTable'
// import useGET from '../../hooks/use-get.hook'
// import usePost from '../../hooks/use-post.hook'
// import formatDate from '../../utils/formatDate'
// function VoucherReviewPosting() {
//   const [page, setPage] = useState(1)
//   const [size, setSize] = useState(20)

//   const [postData, setPostDate] = useState([])
//   const [voucherDetails, setVoucherDetails] = useState([])
//   const [voucherInfo, setVoucherInfo] = useState({})
//   const { data, isLoading, isError, error, refetch } = useGET(
//     API.GetAllTransaction + `PageNumber=${page}&PageSize=${size}`
//   )

//   // add transaction success function
//   const onSuccess = (message) => {
//     notifySuccess(message)
//     reset()
//     refetch()
//   }
//   const { mutate } = usePost(API.PostTransaction, onSuccess)
//   const {
//     handleSubmit,
//     control,
//     reset,
//     watch,
//     setValue,
//     formState: { errors },
//     setError,
//   } = useForm({
//     resolver: yupResolver(),
//     defaultValues: {
//       transactionDetails: [
//         {
//           accountNo: '',
//           accName: '',
//           drAmount: 0,
//           crAmount: 0,
//           accountParticular: '',
//         },
//         {
//           accountNo: '',
//           accName: '',
//           drAmount: 0,
//           crAmount: 0,
//           accountParticular: '',
//         },
//       ],
//     },
//   })
//   const { fields, append, remove } = useFieldArray({
//     control,
//     name: 'transactionDetails',
//   })

//   //table heading
//   const headings = [
//     { label: 'TXN No', className: 'w-25', key: 'transNo' },
//     {
//       label: 'TXN Date',
//       className: 'w-25',
//       key: 'transDate',
//       render: (value) => formatDate(value),
//     },
//     {
//       label: 'Clearing Date',
//       className: 'w-25',
//       key: 'clearingDate',
//       render: (value) => formatDate(value),
//     },
//     { label: 'General Particular', className: 'w-25', key: 'genParticular' },
//     {
//       label: (
//         <Form.Check
//           label={'All'}
//           onChange={(e) => {
//             if (e.target.checked) {
//               setPostDate(
//                 data?.data?.data?.map((item) => ({
//                   transNo: item?.transNo.trim(),
//                 }))
//               )
//             } else {
//               setPostDate([])
//             }
//           }}
//         />
//       ),
//       className: 'w-25',
//       key: 'id',
//       render: (value, item) => {
//         return (
//           <Form.Check
//             checked={postData.some(
//               (post) => post?.transNo === item?.transNo.trim()
//             )}
//             onChange={(e) => {
//               if (e.target.checked) {
//                 // push new array
//                 if (
//                   !postData?.some((post) => post?.transNo === item?.transNo)
//                 ) {
//                   setPostDate((postData) => [
//                     ...postData,
//                     { transNo: item?.transNo.trim() },
//                   ])
//                 }
//               } else {
//                 // pop from new array
//                 setPostDate((postData) => {
//                   const newPostData = [...postData]
//                   return newPostData?.filter(
//                     (post) => post?.transNo !== item?.transNo.trim()
//                   )
//                 })
//               }
//             }}
//           />
//         )
//       },
//     },
//   ]

//   const headingsVoucherDetails = [
//     { label: 'Account No', className: 'w-25', key: 'accountNo' },
//     { label: 'Account Name', className: 'w-25', key: 'accName' },
//     {
//       label: 'Dr. Amount',
//       className: 'w-25 text-end',
//       key: 'drAmount',
//     },
//     {
//       label: 'Cr. Amount',
//       className: 'w-25 text-end',
//       key: 'crAmount',
//     },
//     { label: 'Particulars', className: 'w-25', key: 'accountParticular' },
//   ]

//   const totalDrCrAmount = useCallback(() => {
//     let totalDrAmount = 0
//     let totalCrAmount = 0
//     voucherDetails?.map((item) => {
//       if (!item?.drAmount && !item?.crAmount) {
//         return
//       }
//       totalDrAmount += parseInt(item?.drAmount)
//       totalCrAmount += parseInt(item?.crAmount)
//     })
//     return {
//       totalDrAmount,
//       totalCrAmount,
//     }
//   }, [voucherDetails])

//   const fetchEditData = async (id) => {
//     const path = `${API.GetPrePostingTransactionById}/${id}`
//     try {
//       const response = await globalAxiosInstance.get(path)
//       setVoucherDetails(
//         response?.data?.data?.transactionDetailsGlobals?.map((item) => ({
//           ...item,
//           drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
//           crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0,
//         }))
//       )
//       setVoucherInfo({
//         transNo: response?.data?.data?.transNo,
//         transDate: response?.data?.data?.transDate,
//         clearingDate: response?.data?.data?.clearingDate,
//       })
//     } catch (error) {
//       throw new Error('Error fetching data from API')
//     }
//   }

//   const handleView = (item) => {
//     fetchEditData(item?.id)
//   }

//   const actionIcons = [
//     {
//       icon: <BsEye color="white" size={16} />,
//       handler: handleView,
//       bgColor: 'btn-primary',
//     },
//   ]

//   const _handlePostTransaction = () => {
//     if (!postData?.length) {
//       toast.error('Must be select one transaction')
//       return
//     }
//     mutate(postData)
//   }

//   return (
//     <>
//       <PageTitle
//         activeMenu="Voucher Entry"
//         motherMenu="Voucher"
//         pageContent="voucherEntry"
//       />
//       <div className="card">
//         <div className="card-body">
//           <fieldset
//             className="border rounded"
//             style={{ marginBottom: '2%', paddingLeft: '2%' }}
//           >
//             <legend className="float-none w-auto">Transaction Info</legend>
//             <CommonTable
//               headings={headings}
//               data={data?.data}
//               // isLoading={Isloading}
//               actionIcons={actionIcons}
//               page={page}
//               setPage={setPage}
//               size={size}
//               setSize={setSize}
//               // refetch={Rfetech}
//             />
//           </fieldset>
//           {Object.keys(voucherInfo).length > 0 && (
//             <fieldset
//               className="border rounded"
//               style={{ marginBottom: '2%', paddingLeft: '2%' }}
//             >
//               <legend className="float-none w-auto">Viewed Info</legend>

//               <div className="d-flex justify-content-start gap-3">
//                 <Badge bg="info" className="mb-2">
//                   TNX No - {voucherInfo?.transNo}
//                 </Badge>
//                 <Badge bg="success" className="mb-2">
//                   TXN Date - {formatDate(voucherInfo?.transDate)}
//                 </Badge>
//                 <Badge bg="primary" className="mb-2">
//                   Clearing Date - {formatDate(voucherInfo?.clearingDate)}
//                 </Badge>
//               </div>
//             </fieldset>
//           )}
//           <fieldset
//             className="border rounded"
//             style={{ marginBottom: '2%', paddingLeft: '2%' }}
//           >
//             <legend className="float-none w-auto">Voucher Info</legend>
//             <>
//               <CommonTable
//                 headings={headingsVoucherDetails}
//                 data={voucherDetails}
//                 // isLoading={Isloading}
//                 // actionIcons={actionIcons}
//                 page={0}
//                 disablePagination={true}
//                 size={0}
//                 // setSize={setSize}
//                 // refetch={Rfetech}
//               >
//                 <tr>
//                   <td colspan="2"></td>
//                   <td className="text-end">Total Amount</td>
//                   <td className="text-end">
//                     {totalDrCrAmount()?.totalDrAmount}
//                   </td>
//                   <td className="text-end">
//                     {totalDrCrAmount()?.totalCrAmount}
//                   </td>
//                 </tr>
//               </CommonTable>
//             </>
//           </fieldset>
//           {/* <fieldset
//             className="border rounded"
//             style={{ marginBottom: '2%', paddingLeft: '2%' }}
//           >
//             <legend className="float-none w-auto">Review</legend>
//             <div className="row">
//               <div className="col">
//                 <label>
//                   {'Review Comment'} <span className="text-danger">*</span>
//                 </label>
//                 <CommonInputFields
//                   // label={'Review Comment'}
//                   errors={errors}
//                   type={'textarea'}
//                   style={{ minHeight: '200px' }}
//                   placeholder={'Write here!'}
//                   required={true}
//                   name={'reviewComment'}
//                   control={control}
//                 />
//               </div>
//               <div className="col">
//                 <CommonInputFields
//                   label={'Reviewed By'}
//                   errors={errors}
//                   type={'text'}
//                   name={'reviewedBy'}
//                   control={control}
//                 />
//                 <CommonInputFields
//                   label={'Review Date'}
//                   errors={errors}
//                   type={'date'}
//                   placeholder={'Enter Date'}
//                   name={'reviewDate'}
//                   control={control}
//                 />
//                 <div
//                   className="d-flex gap-3"
//                   style={{ marginLeft: '35%', padding: '10px' }}
//                 >
//                   <Button variant="primary">Add to review</Button>
//                   <Button variant="info">Review List</Button>
//                 </div>
//               </div>
//             </div>
//           </fieldset> */}
//           <div
//             className="d-flex justify-content-center  gap-3"
//             style={{ padding: '10px' }}
//           >
//             <Button variant="info" onClick={_handlePostTransaction}>
//               Post
//             </Button>
//             {/* <Button variant="primary">Review List</Button> */}
//             {/* <Button variant="warning">Sent Review</Button> */}
//             <Button
//               variant="danger"
//               onClick={() => {
//                 reset()
//                 setPostDate([])
//                 setVoucherDetails([])
//                 setVoucherInfo({})
//               }}
//             >
//               Reset
//             </Button>
//           </div>
//         </div>
//       </div>
//     </>
//   )
// }

// export default VoucherReviewPosting
