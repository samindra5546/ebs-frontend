import React from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import PackageListTable from './PackageListTable'

export const ListPackage = () => {
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } = useUrlPagination()

	//getting all Banners
	const {
		data: allPackage = {},
		isLoading: allPackageLoading,
		refetch
	} = useTourQuery(['package_list', page, size], `/tourPackages?PageNumber=${page}&PageSize=${size}`, {})

	return (
		<div>
			<PageTitle activeMenu={`Package List`} motherMenu="Configuration" pageContent={`Package List`} />
			<div className="d-flex justify-content-end"></div>
			<div className="row">
				<div className="col-lg-12">
					<div className="card">
						<div className="card-header d-flex justify-content-between gap-2">
							<h4 className="card-title">Package List</h4>
						</div>
						<div className="card-body" style={{ paddingTop: '10px' }}>
							<PackageListTable
								allPackage={allPackage}
								allPackageLoading={allPackageLoading}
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
