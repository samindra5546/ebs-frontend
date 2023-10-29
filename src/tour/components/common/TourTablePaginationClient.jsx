import { Fragment } from 'react'
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md'
import ReactPaginate from 'react-paginate'
import useUrlPagination from '../../../hooks/useUrlPagination'

const TourTablePaginationClient = ({ tableInstance }) => {
	// const { page, size, setPage, setSize } = useUrlPagination()

	const size = tableInstance?.options.state.pagination.pageSize
	const page = tableInstance?.options.state.pagination.pageIndex + 1

	const totalRecords = tableInstance?.getRowModel().rows?.length

	const totalPages = tableInstance?.getPageCount() - 1

	const showingFrom = page * size - size + 1
	const showingTo = page * size > totalRecords ? totalRecords : page * size
	const totalRecordsCount = totalRecords ?? totalPages * size

	return (
		<Fragment>
			{!!totalPages && (
				<div className="d-flex gap-2 justify-content-between align-items-center">
					<div>
						<select
							value={size}
							name="page"
							id="page"
							className="form-select"
							onChange={(e) => tableInstance?.setPageSize(e.target.value)}>
							<option value={10}>10</option>
							<option value={20}>20</option>
							<option value={50}>50</option>
							<option value={100}>100</option>
						</select>
					</div>

					{!!totalRecords && (
						<p>
							Showing
							<b> {showingFrom} </b>
							to
							<b> {showingTo} </b>
							of
							<b> {totalRecordsCount} </b>
							records
						</p>
					)}

					<div className="react__pagination">
						{!!totalPages && (
							<ReactPaginate
								activeClassName={'item active-pagination'}
								breakClassName={'item break-me '}
								breakLabel="..."
								containerClassName={'pagination'}
								disabledClassName={'disabled-page'}
								marginPagesDisplayed={2}
								nextClassName={'item next'}
								nextLabel={<MdNavigateNext size={25} />}
								previousClassName={'item previous'}
								previousLabel={<MdNavigateBefore size={25} />}
								pageClassName={'item pagination-page '}
								pageCount={totalPages ?? 0}
								onPageChange={({ selected }) =>
									tableInstance.setPageIndex(selected + 1)
								}
								forcePage={page - 1}
							/>
						)}
					</div>
				</div>
			)}
		</Fragment>
	)
}

export default TourTablePaginationClient

{
	/* <div>
									<button
										onClick={() => tableInstance.setPageIndex(0)}
										disabled={!tableInstance.getCanPreviousPage()}>
										{'<<'}
									</button>
									<button
										onClick={() => tableInstance.previousPage()}
										disabled={!tableInstance.getCanPreviousPage()}>
										Previous Page
									</button>
									<button
										onClick={() => tableInstance.nextPage()}
										disabled={!tableInstance.getCanNextPage()}>
										Next Page
									</button>
									<button
										onClick={() =>
											tableInstance.setPageIndex(
												tableInstance.getPageCount() - 1
											)
										}
										disabled={!tableInstance.getCanNextPage()}>
										{'>>'}
									</button>
								</div>
								<hr />
								<ul>
									<li>
										You are on page number:{' '}
										{tableInstance.options.state.pagination.pageIndex}
									</li>
									<li>Total pages: {tableInstance.getPageCount() - 1}</li>
								</ul>
								<hr />
								<input
									type="number"
									defaultValue={
										tableInstance.options.state.pagination.pageIndex
									}
									onChange={(e) => tableInstance.setPageIndex(e.target.value)}
								/>
								<hr />
								<h4>
									Current page size:{' '}
									{tableInstance.options.state.pagination.pageSize}
								</h4>
								<select
									value={tableInstance.options.state.pagination.pageSize}
									onChange={(e) => tableInstance.setPageSize(e.target.value)}>
									{[10, 25, 50].map((pageSizeEl) => {
										return (
											<option key={pageSizeEl} value={pageSizeEl}>
												{pageSizeEl}
											</option>
										)
									})}
								</select> */
}
