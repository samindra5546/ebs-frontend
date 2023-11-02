import React, { useMemo } from 'react'
import { Table as BTable } from 'react-bootstrap'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { useTourQuery } from '../../tour-api/tourQueryClient'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable
} from '@tanstack/react-table'
import { useEffect } from 'react'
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

  const salesChannelAccessorFn = (row) => {
    if (row.salesChannel == 1) {
      return 'Front Office'
    } else if (row.salesChannel == 2) {
      return 'Back Office'
    } else if (row.salesChannel == 3) {
      return 'Both'
    } else if (row.salesChannel == 4) {
      return 'B2B'
    } else if (row.salesChannel == 5) {
      return 'Mobile'
    } else if (row.salesChannel == 6) {
      return 'All'
    }
    // else {
    // 	return row.salesChannel
    // }
  }

  const isHajjUmrahPackageCell = (props) => {
    if (props.getValue()) {
      return (
        <div className="d-flex align-items-center">
          <i className="fa fa-circle text-success me-1"></i> Yes
        </div>
      )
    } else {
      return (
        <div className="d-flex align-items-center">
          <i className="fa fa-circle text-danger me-1"></i> No
        </div>
      )
    }
  }

  const isActiveCell = (props) => {
    if (props.getValue()) {
      return <span style={{ color: '#009D81' }}>Active</span>
    } else {
      return <span style={{ color: '#FF2E74' }}>Inactive</span>
    }
  }

  const actionCell = (props) => {
    return (
      <div
        className="d-flex gap-1 justify-content-center "
        onClick={() => handleUpdate(props.getValue())}>
        <button className="btn btn-primary shadow btn-xs sharp me-1">
          <i className="fas fa-pencil-alt"></i>
        </button>
      </div>
    )
  }

  const durationAccessorFn = (row) => {
    if (row.packageMode == 'Activity Based') {
      return row.activityDuration + ' hr'
    }

    if (row.packageMode == 'Night Stay') {
      return row.noOfNights + ' nights, ' + row.noOfDays + ' days'
    }
  }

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
    }),

    columnHelper.accessor('activityDuration', {
      header: () => <span>Duration</span>,
      accessorFn: durationAccessorFn
    }),
    columnHelper.accessor('salesChannel', {
      header: () => <span>Sales Channel</span>,
      accessorFn: salesChannelAccessorFn
    }),
    columnHelper.accessor('isHajjUmrahPackage', {
      header: () => <span>Is Hajj/Umrah</span>,
      cell: isHajjUmrahPackageCell
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: isActiveCell
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: actionCell
    })
  ]

  const data = useMemo(() => allPackage, [allPackage])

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
  useEffect(() => {
    refetch()
  }, [])

  return (
    <div>
      <div className="d-flex justify-content-end"></div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Package List</h4>
              {/* <TableSearchBar /> */}
              <div className="">
                <input
                  className="form-control"
                  type="text"
                  placeholder="Filter"
                  value={filtering}
                  onChange={(e) => setFiltering(e.target.value)}
                />
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: '10px' }}>
              <div className="p-2">
                <div className="table-container">
                  <BTable
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary">
                      {tableInstance.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <th className="sticky-col-right" key={header.id}>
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
                            <td className="sticky-col-right" key={cell.id}>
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

                  <TourTablePaginationClient
                    tableInstance={tableInstance}
                    dataLength={data?.length ?? 0}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
