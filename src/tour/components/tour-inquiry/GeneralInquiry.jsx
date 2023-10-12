import React, { Fragment } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import TableSearchBar from '../../../admin/Components/Common/TableComponents/TableSearchBar'
import { useMutation, useQuery } from '@tanstack/react-query'
import useUrlPagination from '../../../hooks/useUrlPagination'
import mutationToaster from '../../../utils/mutationToaster'
import globalAxiosInstance from '../../../helper/axiosInterceptor'
import { GeneralInquiryTable } from './GeneralInquiryTable'

export const GeneralInquiry = () => {
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } = useUrlPagination()
	const {
		data: genericInquiries,
		isLoading: allGenericInquiriesLoading,
		refetch: refetch
	} = useQuery(
		[`http://localhost:8089/api/v1/tourInquiries?page=${page}&size=${size}`],

		{
			onSuccess: ({ data = {} }) => {
				rollbackPageByRecords(data?.totalRecords)
			}
		}
	)

	console.log(genericInquiries)

	return (
		<Fragment>
			<PageTitle activeMenu="Refund Policy" motherMenu="Tour Configuration" pageContent="Refund Policy" />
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
							/>
						</div>
					</div>
				</div>
			</div>
		</Fragment>
	)
}
