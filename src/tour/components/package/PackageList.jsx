import { useState } from 'react'
import Swal from 'sweetalert2'
import { deleteConfirmation } from '../../../helper/deleteConfirmation'
import Loader from '../../../admin/Components/SharedLayouts/Loader'
import { Table } from 'react-bootstrap'
import tourBackEnd from '../../tour-api/tourAxiosInstance'
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage'
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination'
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient'
import { Link } from 'react-router-dom'

const PackageList = () => {
	const [packageCategoryId, setPackageCategoryId] = useState('')

	// Delete mutation
	const { data, isLoading, isError } = useTourQuery(['general'], `/tourPackages?PageNumber=1&PageSize=10`, {
		onSuccess: (response) => {
			Swal.fire('Success!', `${response?.data}`, 'success')
		}
	})
	console.log('🚀 ~ file: PackageList.jsx:17 ~ PackageList ~ { data, isLoading, isError }:', { data, isLoading, isError })

	const packageCategoryDeleteHandler = (id) => {
		return
	}

	return (
		<div className="table-container">
			<div className="d-flex justify-content-end align-items-end p-3">
				<Link to="/package-creation">
					<button className="btn btn-secondary">Create</button>
				</Link>
			</div>
			{isLoading ? (
				<div className="loader-indicator d-flex justify-content-center align-items-center">
					<Loader />
				</div>
			) : (
				<Table responsive className="primary-table-bordered table-bordered">
					<thead className="thead-primary">
						<tr>
							<th scope="col" className="text-center sticky-col-left" style={{ width: '4%' }}>
								SL No
							</th>
							{/*<th scope="col" style={{ width: "10%" }}>*/}
							{/*  Image*/}
							{/*</th>*/}
							<th scope="col">Package Code</th>
							<th scope="col">Location</th>
							<th scope="col">Package Name</th>
							<th scope="col">Tour Direction</th>
							<th scope="col">Package Category</th>
							<th scope="col">Tour Mode</th>
							<th scope="col">Duration</th>
							<th scope="col" style={{ width: '10%' }}>
								Is Hajj/Umrah
							</th>
							<th scope="col">Package Itinerary</th>
							<th scope="col" style={{ width: '10%' }}>
								Sales Channel
							</th>
							<th scope="col" style={{ width: '10%' }}>
								Status
							</th>
							<th scope="col" className="text-center sticky-col-right" style={{ width: '5%' }}>
								Action
							</th>
						</tr>
					</thead>

					<tbody>
						{!data?.content?.length ? (
							<TableEmptyMessage />
						) : (
							data?.content?.map((item, idx) => {
								const { packageCode, packageName, isHajjUmrahPackage } = item
								return (
									<tr key={idx}>
										{/* <th className="text-center">{(page - 1) * size + (idx + 1)}</th> */}
										<th className="text-center">{idx + 1}</th>
										<td>{packageCode}</td>
										<td>Location</td>
										<td>{packageName}</td>
										<td>Tour Direction</td>
										<td>Package Category</td>
										<td>Tour Mode</td>
										<td>Duration</td>
										<td>
											{isHajjUmrahPackage ? (
												<div className="d-flex align-items-center">
													<i className="fa fa-circle text-success me-1"></i> Yes
												</div>
											) : (
												<div className="d-flex align-items-center">
													<i className="fa fa-circle text-danger me-1"></i> No
												</div>
											)}
										</td>
										<td>Package Itinerary</td>
										<td>Sales Channel</td>
										<td>Status</td>
										{/* <td>
											{2 == 2 ? (
												<div className="d-flex align-items-center">
													<i className="fa fa-circle text-success me-1"></i> Active
												</div>
											) : (
												<div className="d-flex align-items-center">
													<i className="fa fa-circle text-danger me-1"></i> Inactive
												</div>
											)}
										</td> */}
										<td>
											<div className="d-flex gap-1 justify-content-center">
												<button onClick={() => console.log('edit')} className="btn btn-primary shadow btn-xs sharp me-1">
													<i className="fas fa-pencil-alt"></i>
												</button>
												{/* {packageCategoryDeleteLoading && packageCategoryId === id ? (
													<Loader supplierDeleteLoading />
												) : (
													<button
														className="btn btn-danger shadow btn-xs sharp"
														onClick={() => {
															packageCategoryDeleteHandler(id)
														}}>
														<i className="fa fa-trash"></i>
													</button>
												)} */}
											</div>
										</td>
									</tr>
								)
							})
						)}
					</tbody>
				</Table>
			)}
			{/* <TablePagination totalPages={allPackageCategory?.totalPages} totalRecords={allPackageCategory?.totalElements} /> */}
		</div>
	)
}
export default PackageList
