import React, { useState } from 'react'
import { Table } from 'react-bootstrap'
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination'
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage'
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton'
import Swal from 'sweetalert2'
import { handleOnErrorValidationMessage } from '../../../helper/validationMessageHandler'
import { declineConfirmation } from '../../../helper/declineConfirmation'
import { useMutation } from '@tanstack/react-query'
import globalAxiosInstance from '../../../helper/axiosInterceptor'
import Loader from '../../../admin/Components/SharedLayouts/Loader'

export const GeneralInquiryTable = ({ allGeneralInquiries, allGeneralInquiriesLoading, page, size, refetch }) => {
	const [generalInquiryId, setGeneralInquiryId] = useState(null)

	const { mutate: generalInquiryDeclineMutate, isLoading: generalInquiryDeclineLoading } = useMutation(
		() => globalAxiosInstance.patch(`http://localhost:8089/api/v1/tourInquiries/decline/${generalInquiryId}`),
		{
			enabled: !!generalInquiryId,
			onSuccess: () => {
				Swal.fire('Declined!', `Tour Inquiry has been declined.`, 'success')
				refetch()
			},
			onError: handleOnErrorValidationMessage
		}
	)
	const generalInquiryDeclineHandler = (id) => {
		if (id) {
			declineConfirmation().then((result) => {
				if (result.isConfirmed) {
					setGeneralInquiryId(id)
					generalInquiryDeclineMutate()
				}
			})
		}
	}
	const customerTypes = {
		Reminder: 'New',
		Pending: 'Lead',
		Declined: 'Closed',
		Closed: 'Closed',
		Booked: 'Booked'
	}
	return (
		<>
			<Table responsive className="primary-table-bordered table-bordered">
				<thead className="thead-primary">
					<tr>
						<th scope="col" className="text-left" style={{ width: '3%' }}>
							SL No
						</th>
						<th scope="col" className="w-25 text-left">
							Inquiry ID
						</th>
						<th scope="col" className="w-25 text-left">
							Personal Info
						</th>
						<th scope="col" className="w-25 text-left">
							Date of Inquiry
						</th>
						<th scope="col" className="w-25 text-left">
							Mobile
						</th>
						<th scope="col" className="w-25 text-left">
							Destination
						</th>
						<th scope="col" className="w-25 text-left">
							Leaving from
						</th>
						<th scope="col" className="">
							Preferred Date
						</th>
						<th scope="col" className="">
							Next Reminder Date
						</th>
						<th scope="col" className="text-left">
							Requirement
						</th>
						<th scope="col" className="text-left">
							Customer Type
						</th>
						<th scope="col" className="text-left">
							Actions
						</th>
						<th scope="col" className="text-left">
							Status
						</th>
					</tr>
				</thead>
				{allGeneralInquiriesLoading ? (
					<TableLoaderSkeleton rowCount={size} />
				) : (
					<tbody>
						{!allGeneralInquiries?.content ? (
							<TableEmptyMessage />
						) : (
							allGeneralInquiries?.content?.map((item, index) => {
								const {
									id,
									name,
									inquiryNumber,
									email,
									dateOfInquiry,
									mobileNumber,
									inquiryLocation,
									customerLocation,
									preferredJourneyDate,
									requirement,
									nextReminderDate,
									inquiryStatus
								} = item
								return (
									<tr key={index}>
										<th className="text-left">{(page - 1) * size + (index + 1)}</th>
										<td className="text-left">{inquiryNumber}</td>
										<td className="text-left">
											<span>{name}</span> <br />
											<span style={{ color: '#999999' }}>{email}</span>
										</td>
										<td className="text-left">{dateOfInquiry}</td>
										<td className="text-left">{mobileNumber}</td>
										<td className="text-left">{inquiryLocation}</td>
										<td className="text-left">{customerLocation}</td>
										<td className="text-left">{preferredJourneyDate}</td>
										<td className="text-left">{nextReminderDate ? nextReminderDate : 'Not Set yet.'}</td>
										<td className="text-left">{requirement}</td>
										<td className="text-left">{customerTypes[inquiryStatus]}</td>
										<td>
											{Boolean(generalInquiryDeclineLoading && generalInquiryId === id) ? (
												<Loader roleDeleteLoading />
											) : (
												<button
													className="btn btn-danger shadow sharp"
													disabled={inquiryStatus === 'Declined'}
													onClick={() => {
														generalInquiryDeclineHandler(id)
													}}>
													Decline
												</button>
											)}
										</td>
										<td className="text-left">{inquiryStatus}</td>
									</tr>
								)
							})
						)}
					</tbody>
				)}
			</Table>

			<TablePagination totalPages={allGeneralInquiries?.totalPages} totalRecords={allGeneralInquiries?.totalElements} />
		</>
	)
}
