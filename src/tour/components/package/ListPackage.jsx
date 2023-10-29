import React, { useMemo } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import PackageListTable from './PackageListTable'
import { Link } from 'react-router-dom'
import TableSearchBar from '../../../admin/Components/Common/TableComponents/TableSearchBar'
import { Table as BTable } from 'react-bootstrap'

import {
	createColumnHelper,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	useReactTable
} from '@tanstack/react-table'
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination'

export const ListPackage = ({ handleMode, mode, handleUpdate }) => {
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
		useUrlPagination()

	const {
		data: allPackage = {},
		isLoading: allPackageLoading,
		refetch
	} = useTourQuery(
		['package_list', page, size, mode],
		// `/tourPackages?PageNumber=${page}&PageSize=${size}`,
		`/tourPackages?PageNumber=1&PageSize=1111`,
		{
			onSuccess: ({ data = {} }) => {
				rollbackPageByRecords(data?.totalElements)
			}
		}
	)

	console.log('allPackage', allPackage)

	let arr = []

	for (let i = 0; i < allPackage?.content?.length; i++) {
		arr.push({
			id: allPackage?.content[i].id,
			packageCode: allPackage?.content[i].packageCode,
			location: allPackage?.content[i].location,
			packageName: allPackage?.content[i].packageName,
			tourDirection: allPackage?.content[i].tourDirection,
			category: allPackage?.content[i].category,
			packageMode: allPackage?.content[i].packageMode,
			travelMode: allPackage?.content[i].travelMode
		})
	}

	console.log('arr--', arr)

	const columnHelper = createColumnHelper()

	const columns = [
		columnHelper.accessor('id', {
			header: () => <span>ID</span>
		}),
		columnHelper.accessor('packageCode', {
			header: () => <span>Package Code</span>
		}),
		columnHelper.accessor('location', {
			header: () => <span>Location</span>
		}),
		columnHelper.accessor('packageName', {
			header: () => <span>Package Name</span>
		}),
		columnHelper.accessor('tourDirection', {
			header: () => <span>Tour Direction</span>
		}),
		columnHelper.accessor('category', {
			header: () => <span>Category</span>
		}),
		columnHelper.accessor('packageMode', {
			header: () => <span>Package Mode</span>
		}),
		columnHelper.accessor('travelMode', {
			header: () => <span>Tour Mode</span>
		})
	]

	const data = useMemo(() => arr, [allPackage?.content])

	const [filtering, setFiltering] = React.useState('')

	const tableInstance = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		state: {
			globalFilter: filtering
		},
		onGlobalFilterChanged: setFiltering
	})

	console.log('tableInstance', tableInstance.getHeaderGroups()[0])

	return (
		<div>
			<div className="d-flex justify-content-end"></div>
			<div className="row">
				<div className="col-lg-12">
					<div className="card">
						<div className="card-header d-flex justify-content-between gap-2">
							<h4 className="card-title">Package List</h4>
							{/* <TableSearchBar /> */}
						</div>
						<div className="card-body" style={{ paddingTop: '10px' }}>
							{/* <PackageListTable
								allPackage={allPackage}
								allPackageLoading={allPackageLoading}
								page={page}
								setPage={setPage}
								size={size}
								setSize={setSize}
								refetch={refetch}
								handleUpdate={handleUpdate}
							/> */}

							<div className="p-2">
								<input
									type="text"
									value={filtering}
									onChange={(e) => setFiltering(e.target.value)}
								/>
								<hr />
								<BTable
									responsive
									className="primary-table-bordered table-bordered">
									<thead className="thead-primary">
										{tableInstance.getHeaderGroups().map((headerGroup) => (
											<tr key={headerGroup.id}>
												{headerGroup.headers.map((header) => (
													<th key={header.id}>
														{header.isPlaceholder
															? null
															: flexRender(
																	header.column.columnDef.header,
																	header.getContext()
															  )}
													</th>
												))}
											</tr>
										))}
									</thead>
									<tbody>
										{tableInstance.getRowModel().rows?.map((row) => (
											<tr key={row.id}>
												{row.getVisibleCells().map((cell) => (
													<td key={cell.id}>
														{flexRender(
															cell.column.columnDef.cell,
															cell.getContext()
														)}
													</td>
												))}
											</tr>
										))}
									</tbody>
								</BTable>
								<TablePagination
									totalPages={allPackage?.totalPages}
									totalRecords={allPackage?.totalElements}
								/>

								{/* <hr />
								<div>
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
								</select> */}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
