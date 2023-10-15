import React, { Fragment } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import TableSearchBar from '../../../admin/Components/Common/TableComponents/TableSearchBar'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { GeneralInquiryTable } from './GeneralInquiryTable'
import { useQuery } from '@tanstack/react-query'

export const GeneralInquiry = () => {
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } = useUrlPagination()
	const {
		data: genericInquiries = {},
		isLoading: allGenericInquiriesLoading,
		refetch: refetch
	} = useQuery(
		[`http://localhost:8089/api/v1/tourInquiries?page=${page}&size=${size}`],

		{
			onSuccess: ({ data = {} }) => {
				rollbackPageByRecords(data?.content)
			}
		}
	)

	return (
		<Fragment>
			<PageTitle activeMenu="General Inquiries" motherMenu="Tour Inquiry" pageContent="General Inquiries" />
			<div className="d-flex justify-content-end"></div>
			<div className="row">
				<div className="col-lg-12">
					<div className="card">
						<div className="card-header d-flex justify-content-between gap-2">
							<h4 className="card-title">General Inquiries List</h4>
							<TableSearchBar />
						</div>
						<div className="card-body">
							<GeneralInquiryTable
								allGeneralInquiries={genericInquiries}
								allGeneralInquiriesLoading={allGenericInquiriesLoading}
								page={page}
								size={size}
								setPage={setPage}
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
