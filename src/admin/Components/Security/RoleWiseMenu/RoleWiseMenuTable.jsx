import { useMutation, useQueryClient } from "@tanstack/react-query";
import React from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import mutationToaster from "../../../../utils/mutationToaster";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";

const RoleWiseMenuTable = ({
  refetch,
  menuDispatch,
  menus,
  roleId,
  serviceId,
}) => {
  const queryClient = useQueryClient();
  const remainMenuList = menus?.filter(
    (menu) => menu.isAdd || menu.isUpdate || menu.isView || menu.isDelete,
  );

  // menu permission create mutation
  const { mutate: menuAddMutate, isLoading: menuAddLoading } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.put("/api/RoleWiseMenu/Save", payload),
      ),
    {
      onSuccess: () => {
        queryClient.refetchQueries([
          `/api/Menu/GetUserWiseMenu?serviceId=${serviceId}`,
        ]);
        refetch();
      },
    },
  );

  return (
    <>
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
              Has Permission
            </th>
            {/* <th scope="col" className="text-center">
              View
            </th>
            <th scope="col" className="text-center">
              Add
            </th>
            <th scope="col" className="text-center">
              Edit
            </th>
            <th scope="col" className="text-center">
              Delete
            </th> */}
          </tr>
        </thead>

        <tbody>
          {!menus?.length ? (
            <TableEmptyMessage />
          ) : (
            menus?.map(
              (
                { menuName, isAdd, isUpdate, isView, isDelete, menuId },
                idx,
              ) => (
                <tr key={idx}>
                  <th className="text-center">{idx + 1}</th>
                  <td>{menuName}</td>
                  <td className="text-center" style={{ width: "10%" }}>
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
                  {/* <td className="text-center">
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
                  </td> */}
                </tr>
              ),
            )
          )}
        </tbody>
      </Table>

      <button
        className="btn btn-primary w-100 mt-3"
        onClick={() =>
          menuAddMutate({
            roleId: parseInt(roleId),
            serviceId: parseInt(serviceId),
            permissionList: remainMenuList ?? [],
          })
        }
        disabled={menuAddLoading}
      >
        {menuAddLoading ? "Saving..." : "Save"}
      </button>
    </>
  );
};

export default RoleWiseMenuTable;
