import React, { useState } from "react";
import { Table } from "react-bootstrap";

import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import Loader from "../../SharedLayouts/Loader";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const CurrencyTable = ({
    allCurrency,
    page,
    setPage,
    size,
    setSize,
    branchUpdateHandler,
    allBranchLoading,
    refetch,
    deleteList
}) => {
    const [open, setOpen] = useState(false);
    const [branchId, setBranchId] = useState("");


    //console.log(allCurrency)


    // service Delete mutation
    const { mutate: branchDeleteMutates, isLoading: branchDeleteLoading } =
        useMutation(
            (payload) =>
                globalAxiosInstance.delete(`/api/Branch/Delete?BranchId=${branchId}`),

            {
                enabled: !!branchId,
                onSuccess: (response) => {
                    if (response.data.isSuccess) {
                        notifySuccess(response.data.message);
                        refetch();
                    } else if (!response.data.isSuccess) {
                        notifyError(response.data.message);
                    }
                },
                onError: (errors) => {
                    console.log("error", errors);
                    notifyError(errors.message);
                },
            }
        );
    const branchDeleteHandler = (id) => {
        // eslint-disable-next-line no-restricted-globals
        // const confirmed = confirm("Are you sure to delete?");
        setOpen(true);
        setBranchId(id);
        console.log(branchId)
        // if (id) {
        //     setBranchId(id);
        // } else {
        //     setBranchId("");
        // }
    };

    const branchDeleteMutate=()=>{
        deleteList(branchId)
    }

    return (
        <>
            {open && (
                <ConfirmModal
                    msg={"Are you sure to delete this?"}
                    setOpen={setOpen}
                    mutate={branchDeleteMutate}
                />
            )}
            {Boolean(allBranchLoading) ? (
                <Loader allBranchLoading />
            ) : (
                <Table responsive className="primary-table-bordered table-bordered">
                    <thead className="thead-primary">
                        <tr>
                            <th scope="col" className="text-center" style={{ width: "3%" }}>
                                SL
                            </th>
                            <th scope="col" className="w-25">
                                Name
                            </th>
                            <th scope="col" className="w-25">
                                Country
                            </th>
                            <th scope="col" className="w-25">
                                Symbol
                            </th>
                            <th scope="col" className="text-center" style={{ width: "5%" }}>
                                Action
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {allCurrency?.data?.map((data, idx) => (
                            <tr key={idx}>
                                <th className="text-center">
                                    {(page - 1) * size + (idx + 1)}
                                </th>
                                <td>{data.name}</td>
                                <td>{data.countryId}</td>
                                <td>{data.symbol}</td>

                                <td>
                                    <div className="d-flex gap-1 justify-content-center">
                                        <button
                                            onClick={() => branchUpdateHandler(idx)}
                                            className="btn btn-primary shadow btn-xs sharp me-1"
                                        >
                                            <i className="fas fa-pencil-alt"></i>
                                        </button>
                                        {Boolean(
                                            branchDeleteLoading && branchId === data.countryId
                                        ) ? (
                                            <Loader branchDeleteLoading />
                                        ) : (
                                            <button
                                                className="btn btn-danger shadow btn-xs sharp"
                                                onClick={() => {
                                                    branchDeleteHandler(idx);
                                                }}
                                            >
                                                <i className="fa fa-trash"></i>
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )
                        )}
                    </tbody>
                </Table>
            )}
            <div className="d-flex gap-2 justify-content-between align-items-center">
                <div>
                    <select
                        defaultValue=""
                        name="page"
                        id="page"
                        className="form-select"
                        onChange={(e) => {
                            setSize(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
                <ReactPagination
                    currentPage={page}
                    setCurrentPage={setPage}
                    totalPages={allCurrency?.data?.totalPages}
                />
            </div>
        </>
    );
};

export default CurrencyTable;
