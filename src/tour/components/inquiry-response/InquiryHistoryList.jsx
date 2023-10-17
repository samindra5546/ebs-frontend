import React, { Fragment, useState } from 'react'
import { Table } from 'react-bootstrap'
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination'
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage'
import Swal from 'sweetalert2'
import { useMutation } from '@tanstack/react-query'
import { handleOnErrorValidationMessage } from '../../../helper/validationMessageHandler'
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton'
import formatDate from '../common/dateFormatter'

const InquiryHistoryList = ({
	data,
	dataLoading,
	//   updateHandler,
	page,
	//   setSize,
	//   setPage,
	size
	//   refetch,
	//   reset,
}) => {
	const [locationId, setLocationId] = useState('')

	const historyData = data?.content

	return (
		<>
			<Fragment>
				<Table responsive className="primary-table-bordered table-bordered mt-2">
					<thead className="thead-primary">
						<tr>
							<th scope="col" className="text-center" style={{ width: '3%' }}>
								SL
							</th>
							<th scope="col" className="w-25">
								Response Date
							</th>
							<th scope="col" className="w-25">
								Response Text
							</th>
							<th scope="col" className="w-25">
								Next Reminder Date
							</th>

							<th scope="col" className="w-25">
								Status
							</th>

							{/* <th scope="col" className="text-center" style={{ width: '5%' }}>
								Action
							</th> */}
						</tr>
					</thead>
					{!!dataLoading ? (
						<TableLoaderSkeleton rowCount={size} />
					) : (
						<tbody>
							{!historyData?.length ? (
								<TableEmptyMessage />
							) : (
								historyData?.map((item, idx) => {
									return (
										<tr key={idx}>
											<th className="text-center">{(page - 1) * size + (idx + 1)}</th>
											<td>{formatDate(item?.responseDate)}</td>
											<td>{item?.responseText}</td>
											<td>{formatDate(item?.nextReminderDate)}</td>

											<td>
												{item?.inquiryStatus === 5 ? (
													<div className="d-flex align-items-center">
														<i className="fa  me-1"></i> Closing
													</div>
												) : (
													<div className="d-flex align-items-center">
														<i className="fa me-1"></i> Reminder
													</div>
												)}
											</td>

											{/* <td>
												<div className="d-flex gap-1 justify-content-center">
													<button onClick={() => updateHandler(item)} className="btn btn-primary shadow btn-xs sharp me-1">
														<i className="fas fa-pencil-alt"></i>
													</button>

													<button
														className="btn btn-danger shadow btn-xs sharp"
														onClick={() => {
															deleteHandler(item)
														}}>
														<i className="fa fa-trash"></i>
													</button>
												</div>
											</td> */}
										</tr>
									)
								})
							)}
						</tbody>
					)}
				</Table>
				<TablePagination totalPages={data?.totalPages} totalRecords={data?.totalElements} />
			</Fragment>
		</>
	)
}

export default InquiryHistoryList
