import React, { useState } from 'react'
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
	} = useTourQuery('booked_package_list', `/tourBookings?pageNumber=${page}&pageSize=${size}`, {})

	console.log('Response------', allBookedPackage?.content)

	let allBookedPackageFilter = allBookedPackage?.content?.filter((obj) => {
		return obj.id === 4
	})

	console.log('Filter--------', allBookedPackageFilter)

	const [currentRadioValue, setCurrentRadioValue] = useState('Tour Package')

	const handleRadioChange = (e) => {
		setCurrentRadioValue(e.target.value)

		console.log('currentRadioValue IN---', currentRadioValue)
	}

	console.log('currentRadioValue', currentRadioValue)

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
						<div className="card-body" style={{ paddingTop: '10px' }}>
							<div className="mb-2">
								<input
									className="mt-2"
									type="radio"
									name="isHajjOrUmrah"
									value="Tour Package"
									onChange={handleRadioChange}
									checked={currentRadioValue === 'Tour Package'}
								/>
								<label className="ms-2 me-3">
									<b>Tour Package</b>
								</label>

								<input
									className="mt-2"
									type="radio"
									name="isHajjOrUmrah"
									value="Hajj Package"
									onChange={handleRadioChange}
									checked={currentRadioValue === 'Hajj Package'}
								/>
								<label className="ms-2">
									<b>Hajj Package</b>
								</label>
							</div>
							<BookedPackageTable
								allBookedPackage={allBookedPackage}
								allBookedPackageFilter={allBookedPackageFilter}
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
