import React from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import BookedPackageTable from './BookedPackageTable'

export const BookedPackageList = () => {
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } = useUrlPagination()

	//getting all Banners
	const {
		data: allBookedPackage = {},
		isLoading: allBookedPackageLoading,
		refetch
	} = useTourQuery('booked_package_list', `/tourBookings?pageNumber=${page}&pageSize=${size}`, {
		onSuccess: (data) => {
			rollbackPageByRecords(data.content)
		}
	})

	return (
		<div>
			<PageTitle activeMenu={`Booked Package List`} motherMenu="Configuration" pageContent={`Booked Package List`} />
			<div className="d-flex justify-content-end"></div>
			<div className="row">
				<div className="col-lg-12">
					<div className="card">
						<div className="card-header d-flex justify-content-between gap-2">
							<h4 className="card-title">Booked Package List</h4>
						</div>
						<div className="card-body">
							<BookedPackageTable
								allBookedPackage={allBookedPackage}
								allBookedPackageLoading={allBookedPackageLoading}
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
		</div>
	)
}
