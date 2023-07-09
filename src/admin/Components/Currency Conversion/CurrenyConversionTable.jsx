import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import ConfirmModal from "../SharedLayouts/ConfirmModal";
import Loader from "../SharedLayouts/Loader";
import ReactPagination from "../SharedLayouts/ReactPagination";
import TableLoaderSkeleton from "../SharedLayouts/TableLoaderSkeleton";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import { deleteConfirmation } from "../../helper/deleteConfirmation";
import Swal from "sweetalert2";

const CurrenyConversionTable = ({
  allCurrencyConversionData,
  allCurrencyConversionLoading,
  page,
  setPage,
  size,
  setSize,
  currencyConvUpdateHandler,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [currencyConvId, setCurrencyConvId] = useState("");

  // currency coversrion Delete mutation
  const {
    mutate: currencyConvDeleteMutate,
    isLoading: currencyConvDeleteLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.delete(
        `/api/CurrencyConversion/Delete/${currencyConvId}`
      ),
    {
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        refetch();
      },
      onError: (errors) => {
        notifyError(errors.data.message);
      },
    }
  );

  const currencyConvDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCurrencyConvId(id);
          currencyConvDeleteMutate();
        }
      });
    }
  };
  return (
    <div>
      <>
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col" className="w-25">
                From Currency
              </th>
              <th scope="col" className="w-25">
                To Currency
              </th>
              <th scope="col" className="w-25">
                Rate
              </th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>
          {allCurrencyConversionLoading ? (
            <TableLoaderSkeleton rowCount={size} />
          ) : (
            <tbody>
              {Boolean(allCurrencyConversionData?.data?.data.length) ? (
                allCurrencyConversionData?.data?.data?.map(
                  (
                    {
                      fromCurrencyName,
                      toCurrencyName,
                      rate,
                      id: currencyConId,
                    },
                    idx
                  ) => (
                    <tr key={idx}>
                      <th className="text-center">
                        {(page - 1) * size + (idx + 1)}
                      </th>
                      <td>{fromCurrencyName}</td>
                      <td>{toCurrencyName}</td>
                      <td>{rate}</td>
                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            onClick={() =>
                              currencyConvUpdateHandler(currencyConId)
                            }
                            className="btn btn-primary shadow btn-xs sharp me-1"
                          >
                            <i className="fas fa-pencil-alt"></i>
                          </button>
                          {Boolean(
                            currencyConvDeleteLoading &&
                              currencyConvId === currencyConId
                          ) ? (
                            <Loader />
                          ) : (
                            <button
                              className="btn btn-danger shadow btn-xs sharp"
                              onClick={() => {
                                currencyConvDeleteHandler(currencyConId);
                              }}
                            >
                              <i className="fa fa-trash"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                )
              ) : (
                <tr>
                  <td colSpan={4} className="text-center text-danger ">
                    No data found
                  </td>
                </tr>
              )}
            </tbody>
          )}
        </Table>
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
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
            totalPages={allCurrencyConversionData?.data?.totalPages}
          />
        </div>
      </>
    </div>
  );
};

export default CurrenyConversionTable;
