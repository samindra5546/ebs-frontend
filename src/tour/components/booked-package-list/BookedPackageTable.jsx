import Loader from '../../../admin/Components/SharedLayouts/Loader'
import { Table } from 'react-bootstrap'
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage'
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination'

const BookedPackageTable = ({ allBookedPackage, allBookedPackageLoading, page, setPage, size, setSize, refetch, reset }) => {
	return (
		<div className="table-container">
			{Boolean(allBookedPackageLoading) ? (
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
							<th scope="col">Inquiry ID</th>
							<th scope="col">Personal Info</th>
							<th scope="col">Date of Booking</th>
							<th scope="col">Booking ID</th>
						</tr>
					</thead>

					<tbody>
						{!allBookedPackage?.content?.length ? (
							<TableEmptyMessage />
						) : (
							allBookedPackage?.content?.map((item, idx) => {
								const { id, inquiryNumber, name, bookingDate, bookingNumber } = item
								return (
									<tr key={idx}>
										<th className="text-center">{(page - 1) * size + (idx + 1)}</th>
										<td>{inquiryNumber}</td>
										<td>{name}</td>
										<td>{bookingDate}</td>
										<td>{bookingNumber}</td>
									</tr>
								)
							})
						)}
					</tbody>
				</Table>
			)}
			<TablePagination totalPages={allBookedPackage?.totalPages} totalRecords={allBookedPackage?.totalElements} />
		</div>
	)
}
export default BookedPackageTable
