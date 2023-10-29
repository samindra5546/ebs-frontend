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
import TourTablePaginationClient from '../common/TourTablePaginationClient'

export const ListPackage = ({ handleMode, mode, handleUpdate }) => {
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
		useUrlPagination()

	const {
		data: allPackage = {},
		isLoading: allPackageLoading,
		refetch
	} = useTourQuery(
		['package_list'],
		// `/tourPackages?PageNumber=${page}&PageSize=${size}`,
		`/tourPackages`,
		{
			onSuccess: ({ data = {} }) => {
				rollbackPageByRecords(data?.totalElements)
			}
		}
	)

	console.log('allPackage', allPackage)

	let arr = []

	for (let i = 0; i < allPackage?.length; i++) {
		arr.push({
			id: allPackage[i].id,
			packageCode: allPackage[i].packageCode,
			location: allPackage[i].location,
			packageName: allPackage[i].packageName,
			tourDirection: allPackage[i].tourDirection,
			category: allPackage[i].category,
			packageMode: allPackage[i].packageMode,
			travelMode: allPackage[i].travelMode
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

	const data = useMemo(() => arr, [allPackage])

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
								<div className="row">
									<div className="offset-md-9 col-md-3">
										<input
											className="form-control"
											type="text"
											placeholder="Search"
											value={filtering}
											onChange={(e) => setFiltering(e.target.value)}
										/>
									</div>
								</div>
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
								{/* <TablePagination
									totalPages={!!allPackage && allPackage.length / 10}
									totalRecords={!!allPackage && allPackage.length}
								/> */}

								<TourTablePaginationClient tableInstance={tableInstance} />

								<hr />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
