import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable
} from '@tanstack/react-table';
import React from 'react';
import { Table } from 'react-bootstrap';
import VisaTablePaginationClient from "./VisaTablePaginationClient";

export const CustomVisaTableClient = ({ columns, title, data }) => {
    const [filtering, setFiltering] = React.useState('');

    const tableInstance = useReactTable({
        data: data || [],
        columns: columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: {
            globalFilter: filtering.trim()
        },
        onGlobalFilterChanged: setFiltering
    });
    const size = tableInstance?.options.state.pagination.pageSize;
    const page = tableInstance?.options.state.pagination.pageIndex + 1;

    return (
        <div>
            <div className="d-flex justify-content-end"></div>
            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between gap-2">
                            <h4 className="card-title">{title}</h4>
                            <TableSearchBar value={filtering} setValue={setFiltering} />
                        </div>
                        <div className="card-body" style={{ paddingTop: '10px' }}>
                            <div className="custom-tour-table-container">
                                <Table className="primary-table-bordered table-bordered">
                                    <thead className="thead-primary">
                                    {tableInstance.getHeaderGroups().map((headerGroup) => (
                                        <tr key={headerGroup.id}>
                                            <th scope="col">SL</th>
                                            {headerGroup.headers.map((header) => (
                                                <th
                                                    colSpan={header.colSpan}
                                                    className=""
                                                    key={header.id}>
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

                                    {tableInstance?.getRowModel()?.rows?.length > 0 ? (
                                        <tbody>
                                        {tableInstance.getRowModel().rows?.map((row, idx) => (
                                            <tr key={idx}>
                                                <td className="text-center">
                                                    {(page - 1) * size + (idx + 1)}
                                                </td>
                                                {row.getVisibleCells().map((cell, idx) => (
                                                    <td className="sticky-col-right" key={idx}>
                                                        {flexRender(
                                                            cell.column.columnDef.cell,
                                                            cell.getContext()
                                                        )}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                        </tbody>
                                    ) : (
                                        <tbody>
                                        <tr>
                                            <td>No Content Found</td>
                                        </tr>
                                        </tbody>
                                    )}
                                </Table>
                            </div>

                            <VisaTablePaginationClient
                                tableInstance={tableInstance}
                                dataLength={data?.length ?? 0}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TableSearchBar = ({ value, setValue }) => {
    return (
        <div className="">
            <input
                className="form-control"
                type="text"
                placeholder="Search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
        </div>
    );
};
