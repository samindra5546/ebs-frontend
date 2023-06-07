import React, { useState } from "react";
import { Table } from "react-bootstrap";
import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const RoleWiseMenuTable = ({
  allMenu,
  page,
  setPage,
  size,
  setSize,
  serviceUpdateHandler,
  allMenuLoading,
  refetch,
  menuDispatch,
  menus,
  roleId,
}) => {
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState("");

  const serviceDeleteHandler = (id) => {
    setOpen(true);
    if (id) {
      setServiceId(id);
    } else {
      setServiceId("");
    }
  };

  const remainMenuList = menus?.filter(
    (menu) => menu.isAdd || menu.isUpdate || menu.isView || menu.isDelete
  );

  // menu permission create mutation
  const { mutate: menuAddMutate, isLoading: menuAddLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/RoleWiseMenu/Add", payload),

    {
      onSuccess: (response) => {
        if (response.data.isSuccess) {
          notifySuccess(response.data.message);
          // reset();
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

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={serviceDeleteHandler}
        />
      )}
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              SL
            </th>
            <th scope="col" className="w-50">
              Menu Name
            </th>
            <th scope="col" className="text-center">
              Add
            </th>
            <th scope="col" className="text-center">
              Edit
            </th>
            <th scope="col" className="text-center">
              View
            </th>
            <th scope="col" className="text-center">
              Delete
            </th>
          </tr>
        </thead>

        <tbody>
          {!Boolean(allMenu?.isSuccess) ? (
            <tr>
              <td colSpan={7} className="text-center fs-5">
                {allMenu?.message}
              </td>
            </tr>
          ) : (
            menus.map(
              (
                { menuText, isAdd, isUpdate, isView, isDelete, menuId },
                idx
              ) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{menuText}</td>
                  <td className="text-center">
                    <input
                      id="isAdd"
                      className="form-check-input"
                      type="checkbox"
                      checked={isAdd}
                      onChange={(e) =>
                        menuDispatch({
                          type: "ADD",
                          payload: { status: e.target.checked, menuId },
                        })
                      }
                    />
                  </td>

                  <td className="text-center">
                    <input
                      id="isUpdate"
                      className="form-check-input"
                      type="checkbox"
                      checked={isUpdate}
                      onChange={(e) =>
                        menuDispatch({
                          type: "UPDATE",
                          payload: { status: e.target.checked, menuId },
                        })
                      }
                    />
                  </td>
                  <td className="text-center">
                    <input
                      id="isView"
                      className="form-check-input"
                      type="checkbox"
                      checked={isView}
                      onChange={(e) =>
                        menuDispatch({
                          type: "VIEW",
                          payload: { status: e.target.checked, menuId },
                        })
                      }
                    />
                  </td>
                  <td className="text-center">
                    <input
                      id="isDelete"
                      className="form-check-input"
                      type="checkbox"
                      checked={isDelete}
                      onChange={(e) =>
                        menuDispatch({
                          type: "DELETE",
                          payload: { status: e.target.checked, menuId },
                        })
                      }
                    />
                  </td>
                </tr>
              )
            )
          )}
        </tbody>
      </Table>
      {/* <div className="d-flex gap-2 justify-content-between align-items-center">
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
          totalPages={allMenu?.data?.totalPages}
        />
      </div> */}
      <button
        disabled={!remainMenuList.length}
        className="btn btn-primary w-100 mt-3"
        onClick={() =>
          menuAddMutate({
            roleId: parseInt(roleId),
            menus: remainMenuList,
          })
        }
      >
        Save
      </button>
    </>
  );
};

export default RoleWiseMenuTable;
